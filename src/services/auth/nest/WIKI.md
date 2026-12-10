Ниже — подробная карта того, как работает проект: от старта процесса до конкретного HTTP-запроса, токенов, БД, Swagger и тестов.

---

# 1. Общая картина

Это **stateless API с состоянием сессий в PostgreSQL**:

- **NestJS 12** принимает HTTP, валидирует вход, применяет гарды и отдаёт JSON.
- **Prisma 7 + `@prisma/adapter-pg`** ходит в PostgreSQL (Neon).
- **JWT** делится на два типа:
  - access — короткий (15 минут), им клиент ходит в API;
  - refresh — длинный (7 дней), им клиент получает новую пару.
- **Сессии хранятся в БД**. В токене только `sub` (id пользователя), `sid` (id сессии), `typ`. Ни ролей, ни email, ни пароля в токене нет.
- **Каждый защищённый запрос проверяет сессию в БД**. Поэтому logout и ротация refresh-токена действуют мгновенно, а не через 15 минут.
- **Пользователи создаются через `POST /api/v1/auth/register`** с ролью `USER`; удаление через
  API отсутствует.

Схема компонентов:

```text
Клиент
  │  HTTP + JSON
  ▼
Express / Nest
  ├─ request-id middleware
  ├─ ThrottlerGuard         (лимиты запросов)
  ├─ JwtAuthGuard           (подпись JWT + сессия в БД)
  ├─ RolesGuard             (@Roles)
  ├─ ValidationPipe         (class-validator)
  ├─ Controller             (тонкий слой)
  ├─ Service                (сценарии)
  ├─ Repository             (Prisma-запросы)
  ▼
PostgreSQL (схема auth)
```

---

# 2. Старт приложения

Точка входа — [main.ts](src/services/auth/nest/src/main.ts#L25).

По шагам:

1. Подключается `reflect-metadata` — без него не работают декораторы Nest и DI.
2. Вешаются обработчики `unhandledRejection` и `uncaughtException`, чтобы падение фонового промиса не убивало процесс молча.
3. `NestFactory.create(AppModule)` собирает DI-контейнер.
4. `configureApp(app)` из [bootstrap.ts](src/services/auth/nest/src/bootstrap.ts#L18) настраивает:
   - `trust proxy` (для корректного IP за nginx/Vercel);
   - `X-Request-Id` middleware;
   - helmet + CSP;
   - CORS по списку `CORS_ORIGINS`;
   - префикс `/api`;
   - URI-версионирование (`/api/v1`, health — нейтральный);
   - глобальный `ValidationPipe`;
   - Swagger, если `SWAGGER_ENABLED=true`.
5. `app.enableShutdownHooks()` — корректное закрытие при SIGTERM/SIGINT.
6. `app.listen(PORT, '0.0.0.0')`.

Nest при инициализации подключает модули и провайдеры. Глобальные штуки зарегистрированы в [app.module.ts](src/services/auth/nest/src/app.module.ts#L38-L44):

```ts
{ provide: APP_FILTER,       useClass: AllExceptionsFilter }
{ provide: APP_INTERCEPTOR,  useClass: LoggingInterceptor }
{ provide: APP_INTERCEPTOR,  useClass: ClassSerializerInterceptor }
{ provide: APP_GUARD,        useClass: ThrottlerGuard }
{ provide: APP_GUARD,        useClass: JwtAuthGuard }
{ provide: APP_GUARD,        useClass: RolesGuard }
```

Порядок гардов важен: сначала лимит запросов, потом аутентификация, потом роли.

`PrismaService` в `onModuleInit` вызывает `$connect()`, в `onModuleDestroy` — `$disconnect()`. Строка подключения берётся из `DATABASE_URL` (pooled Neon), а Prisma CLI для миграций использует `DIRECT_URL`.

---

# 3. Жизненный цикл одного HTTP-запроса

Порядок выполнения в Nest:

```text
1. Middleware          request-id, helmet, cors
2. Guards              Throttler → JWT → Roles
3. Interceptors        Logging → ClassSerializer
4. Pipes               ValidationPipe (для body/query/param)
5. Controller          принимает DTO
6. Service             бизнес-логика
7. Repository          Prisma
8. PostgreSQL
9. Interceptor         сериализация ответа
10. Exception filter   если что-то бросило исключение
```

Важные нюансы:

- **Гарды выполняются до пайпов**, поэтому невалидный пароль не долетит до контроллера, а неавторизованный запрос не тратит время на валидацию.
- **Фильтр исключений** ловит всё: и `HttpException`, и неизвестные ошибки. Контроллеры никогда не формируют тело ошибки вручную.
- **`ClassSerializerInterceptor`** превращает DTO-инстансы в JSON. Пароль и хеш туда попасть не могут, потому что DTO собирается явно.
- **`LoggingInterceptor`** пишет одну строку на успешный/упавший запрос: метод, путь, статус, длительность, `requestId`.

Пример ошибки после фильтра:

```json
{
  "message": ["password must be longer than or equal to 8 characters"],
  "error": "Bad Request",
  "statusCode": 400,
  "timestamp": "2026-12-02T01:47:01.723Z",
  "path": "/api/v1/auth/login",
  "requestId": "2df8aeaa-b1c8-4478-808c-8cd76701bc2f"
}
```

Фильтр — [all-exceptions.filter.ts](src/services/auth/nest/src/common/filters/all-exceptions.filter.ts#L19), логгер — [logging.interceptor.ts](src/services/auth/nest/src/common/interceptors/logging.interceptor.ts#L19).

---

# 4. Логин: что происходит по шагам

`POST /api/v1/auth/login`

```json
{ "login": "admin", "password": "Admin#2026" }
```

Контроллер — [auth.controller.ts](src/services/auth/nest/src/auth/auth.controller.ts#L56), сервис — [auth.service.ts](src/services/auth/nest/src/auth/auth.service.ts#L37).

### Шаг 1. ThrottlerGuard

Лимит для логина — **5 запросов в минуту с одного IP** (`@Throttle`). Глобальный лимит — 300/мин. При превышении — 429.

### Шаг 2. ValidationPipe

`LoginDto`:

- `login` — строка 1…254;
- `password` — строка 8…72 (72 — ограничение bcrypt);
- `whitelist: true` вырезает лишние поля;
- `forbidNonWhitelisted: true` кидает 400, если клиент прислал `role: "ADMIN"`.

### Шаг 3. AuthService.login

1. `UsersRepository.findByLogin()` приводит логин к нижнему регистру и ищет по `username` **или** `email`.
2. `bcrypt.compare()` сравнивает пароль с `passwordHash`.
   - Если пользователь не найден, сравнение всё равно выполняется — с dummy-хешем. Это выравнивает время ответа и не даёт по таймингу понять, существует ли аккаунт.
3. Если пользователя нет, пароль неверный или `isActive=false` — **одно и то же** `401 Invalid username/email or password`.
4. Генерируется `sessionId = randomUUID()`.
5. `TokenService.issuePair()` подписывает два JWT:

```json
access:  { "sub": "<user-id>", "sid": "<session-id>", "typ": "access" }
refresh: { "sub": "<user-id>", "sid": "<session-id>", "typ": "refresh" }
```

Оба — с `exp`, `iss`, `aud`, разными секретами.

6. `SessionRepository.createWithLogin()` в **одной транзакции**:
   - вставляет строку в `auth.sessions` с SHA-256 хешем refresh-токена, `expiresAt`, IP и User-Agent;
   - обновляет `users.lastLoginAt`.
7. Сервис возвращает `AuthResult`, контроллер маппит его в `AuthResponseDto.from()`.
8. `UserResponseDto.from()` перечисляет только публичные поля; `passwordHash` в ответ не попадает физически.

Ответ:

```json
{
  "accessToken": "…",
  "refreshToken": "…",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": { "id": "…", "username": "admin", "role": "ADMIN", ... }
}
```

### Почему хеш refresh-токена, а не сам токен

Если БД утечёт, злоумышленник получит только SHA-256 хеши. Восстановить из них JWT нельзя. Сам refresh-токен есть только у клиента.

---

# 5. Защищённый запрос: `GET /api/v1/auth/me`

```http
Authorization: Bearer <accessToken>
```

### JwtAuthGuard

Файл — [jwt-auth.guard.ts](src/services/auth/nest/src/auth/guards/jwt-auth.guard.ts#L31).

1. Проверяет, помечен ли маршрут `@Public()`. Если да — пропускает без токена (health, login, refresh).
2. Достаёт токен из заголовка `Authorization: Bearer …`.
3. `TokenService.verifyAccess()`:
   - проверяет подпись;
   - проверяет `exp`;
   - проверяет `iss`/`aud`;
   - проверяет `typ === 'access'`, `sub`, `sid`.
4. **Идёт в БД**:

```ts
session.findFirst({
  where: {
    id: sid,
    userId: sub,
    revokedAt: null,
    expiresAt: { gt: new Date() },
  },
  select: {
    id: true,
    user: { select: { id, username, role, isActive } },
  },
});
```

5. Если сессии нет, она отозвана/истекла или пользователь выключен — 401.
6. Кладёт в `request.user`:

```ts
{
  (id, username, role, sessionId);
}
```

Роль берётся **из БД**, а не из токена. Если админа разжаловали, это применится со следующего запроса.

### RolesGuard

Если на маршруте есть `@Roles(Role.ADMIN)`, гард сравнивает `request.user.role` с требуемыми. Для `/api/v1/users` пользователь `USER` получит 403.

### Почему проверка сессии на каждом запросе

Плюс: logout/ротация/блокировка работают мгновенно.
Минус: +1 запрос к БД на защищённый запрос.

Запрос идёт по первичному ключу `sessions.id` и возвращает пользователя join-ом — это один индексированный запрос, не N+1. Если понадобится экстремальная нагрузка, можно кешировать активные сессии в Redis с коротким TTL, но это ослабит мгновенный отзыв.

---

# 6. Refresh: ротация и reuse detection

`POST /api/v1/auth/refresh` с `refreshToken`.

Сервис — [auth.service.ts](src/services/auth/nest/src/auth/auth.service.ts#L68), репозиторий — [session.repository.ts](src/services/auth/nest/src/auth/repositories/session.repository.ts#L109).

```text
1. Проверить подпись/exp/iss/aud/typ=refresh
2. Найти сессию по sid + загрузить пользователя
3. Сессия отозвана?        → 401 (+ отозвать все сессии пользователя)
4. Сессия истекла?         → 401
5. Хеш токена совпадает?   → иначе 401 (+ отозвать все)
6. Пользователь активен?   → иначе 401
7. Выпустить новую пару с новым sid
8. Транзакция:
   - UPDATE sessions SET revokedAt = now WHERE id = old AND revokedAt IS NULL
   - если затронуто 0 строк → false (гонка/повтор)
   - INSERT sessions (новый хеш, новый срок)
9. Вернуть новую пару
```

Почему транзакция: две параллельные попытки обновить один refresh-токен не должны обе создать новую сессию. `updateMany` с условием `revokedAt IS NULL` выигрывает ровно одна; вторая получает `count = 0` и 401.

### Reuse detection

Если клиент повторно присылает уже использованный refresh-токен, это выглядит как кража. Сервис отзывает **все** активные сессии пользователя. Все устройства разлогиниваются, злоумышленник тоже теряет доступ.

### Что происходит со старым access-токеном

Старая сессия помечена `revokedAt`, а guard проверяет сессию в БД. Поэтому старый access-токен **сразу** становится невалидным, хотя его `exp` ещё не истёк. Это проверено smoke-тестом.

---

# 7. Logout

`POST /api/v1/auth/logout` с access-токеном.

1. Guard проверяет токен и активную сессию.
2. `SessionRepository.revokeForUser(sessionId, userId)` ставит `revokedAt = now`.
3. Ответ `204`.

После этого:

- refresh-токен этой сессии не работает;
- access-токен этой сессии не работает, потому что сессия отозвана;
- остальные сессии пользователя не затрагиваются.

Logout идемпотентен: повторный вызов с тем же токеном уже не пройдёт guard (401), но состояние не сломает.

---

# 8. Токены и сессии: полная картина

| Свойство      | Access                   | Refresh                  |
| ------------- | ------------------------ | ------------------------ |
| Время жизни   | 900 сек                  | 604800 сек (7 дней)      |
| Секрет        | `JWT_ACCESS_SECRET`      | `JWT_REFRESH_SECRET`     |
| Payload       | `sub`, `sid`, `typ`      | `sub`, `sid`, `typ`      |
| Где хранится  | нигде (stateless)        | в БД только SHA-256 хеш  |
| Использование | `Authorization: Bearer`  | только `/auth/refresh`   |
| Отзыв         | через `revokedAt` сессии | через `revokedAt` сессии |
| Ротация       | нет                      | при каждом refresh       |

Проверка `iss`/`aud` не даёт использовать токен, выпущенный другим сервисом с тем же секретом. Проверка `typ` не даёт отправить refresh вместо access и наоборот.

Сессии:

```prisma
model Session {
  id               String    @id @default(uuid())
  userId           String
  refreshTokenHash String    @unique
  userAgent        String?
  ipAddress        String?
  expiresAt        DateTime
  revokedAt        DateTime?
  createdAt        DateTime  @default(now())
  user             User      @relation(...)
}
```

Индексы: `userId`, `expiresAt`; уникальный `refreshTokenHash`. Первичный ключ `id` — по нему работает проверка guard.

---

# 9. База данных

Схема — [schema.prisma](src/services/auth/nest/prisma/schema.prisma#L26). Проект живёт в отдельной схеме **`auth`**, чтобы не трогать `public` (там уже была чужая таблица `tasks`).

```text
auth.users
  id, username (unique), email (unique), passwordHash,
  displayName, role, isActive, lastLoginAt, createdAt, updatedAt

auth.sessions
  id, userId, refreshTokenHash (unique), userAgent, ipAddress,
  expiresAt, revokedAt, createdAt

auth."Role" = ADMIN | USER
```

Миграция лежит в `prisma/migrations/20261202043000_init/migration.sql`. Из-за существующей `public.tasks` Prisma не давала применить первую миграцию без reset — она была применена напрямую и помечена как applied. На чистой БД достаточно `pnpm db:setup`.

### Сид

`prisma/seed.ts`:

- 4 аккаунта: `admin`, `user1`, `user2`, `user3`;
- пароли из `SEED_*_PASSWORD` или дефолтные;
- `bcrypt.hash(password, 12)`;
- `upsert` по `username` — повторный запуск не создаёт дубликаты, а обновляет пароль/роль/email.

Пароли по умолчанию: `Admin#2026`, `User1#2026`, `User2#2026`, `User3#2026`.

---

# 10. Конфигурация и подключение к БД

Валидация env — [env.ts](src/services/auth/nest/src/config/env.ts#L19), типизированный доступ — `AppConfig`.

`ConfigModule.forRoot({ validate: validateEnv })`:

- читает `.env`;
- zod проверяет обязательные переменные;
- приводит числа/булевы;
- при ошибке приложение **не стартует** и печатает список проблем.

Ключевые переменные:

| Переменная                                          | Зачем                              |
| --------------------------------------------------- | ---------------------------------- |
| `DATABASE_URL`                                      | pooled-подключение приложения      |
| `DIRECT_URL`                                        | прямой URL для migrate/seed/studio |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`           | разные секреты                     |
| `JWT_ACCESS_TTL_SECONDS`, `JWT_REFRESH_TTL_SECONDS` | TTL                                |
| `JWT_ISSUER`, `JWT_AUDIENCE`                        | `iss`/`aud`                        |
| `BCRYPT_ROUNDS`                                     | cost bcrypt                        |
| `CORS_ORIGINS`                                      | разрешённые origin                 |
| `TRUST_PROXY`                                       | доверять `X-Forwarded-For`         |
| `SWAGGER_ENABLED`                                   | включить `/docs`                   |

Приложение подключается через `@prisma/adapter-pg`:

```ts
new PrismaPg({ connectionString: config.databaseUrl, max: 10 });
```

`DIRECT_URL` используется только Prisma CLI в [prisma.config.ts](src/services/auth/nest/prisma.config.ts). Это важно: PgBouncer не любит DDL и shadow database, поэтому миграции идут напрямую.

---

# 11. Безопасность и наблюдаемость

- **Helmet** — заголовки безопасности + CSP. CSP разрешает inline-скрипты только потому, что Swagger UI без них не рендерится.
- **CORS** — белый список из `CORS_ORIGINS`; `*` поддерживается, но тогда origin отражается.
- **Rate limit** — 300/мин глобально, 5/мин на логин, 20/мин на refresh. Хранится в памяти процесса; для нескольких реплик нужен Redis.
- **Валидация** — `whitelist` + `forbidNonWhitelisted`; лишние поля → 400.
- **Пароли** — bcrypt cost 12, не логируются, не возвращаются.
- **Токены** — минимальный payload, разные секреты, `iss`/`aud`, `typ`, хеш refresh в БД.
- **Request ID** — middleware принимает `X-Request-Id` (до 128 символов) или генерирует UUID, возвращает в заголовке и кладёт в ошибки/логи.
- **Логи** — метод, путь, статус, длительность, requestId; тела запросов и токены не пишутся.
- **Graceful shutdown** — `enableShutdownHooks()` + `$disconnect()` в `onModuleDestroy`.

---

# 12. Swagger

Спека строится из декораторов:

- `@ApiTags` — группы `auth`/`users`/`system`;
- `@ApiOperation` — summary/description;
- `@ApiOkResponse`, `@ApiBadRequestResponse`, `@ApiUnauthorizedResponse`, `@ApiForbiddenResponse`, `@ApiTooManyRequestsResponse`, `@ApiServiceUnavailableResponse` — коды ответов;
- `@ApiProperty` — схемы DTO и примеры;
- `@ApiBearerAuth('access-token')` — замок на защищённых маршрутах.

`createOpenApiDocument()` в [bootstrap.ts](src/services/auth/nest/src/bootstrap.ts#L75) — единый источник и для `/docs`, и для экспорта. Поэтому UI и `openapi.json` не расходятся.

Доступно:

- UI — `/docs`;
- JSON — `/docs-json`;
- статический файл — [openapi.json](src/services/auth/nest/openapi.json);
- пересборка — `pnpm swagger:export`.

В спеке есть именованная Bearer-схема, глобальный `X-Request-Id`, сервер `http://localhost:3001`, примеры и все реальные коды ошибок.

---

# 13. Тесты

**Unit** — [auth.service.test.mjs](src/services/auth/nest/test/unit/auth.service.test.mjs#L58):

- `Test.createTestingModule` + mock-репозитории;
- БД не нужна;
- проверяют логин, неверный пароль, неизвестный логин, disabled-аккаунт, reuse detection, ротацию, logout.

**E2E** — [app.e2e.test.mjs](src/services/auth/nest/test/e2e/app.e2e.test.mjs#L37):

- поднимают настоящий `AppModule` через `@nestjs/testing`;
- применяют тот же `configureApp`, что и production;
- Supertest ходит по HTTP;
- используют реальную БД и сид;
- проверяют health, логин, `/me`, RBAC, валидацию, ротацию, отзыв старого access, logout.

**Smoke** — [smoke.mjs](src/services/auth/nest/scripts/smoke.mjs) — 16 проверок против уже запущенного сервера.

---

# 14. Команды

```bash
cd src/services/auth/nest

pnpm db:setup        # миграции + сид
pnpm dev             # watch-режим, порт 3001
pnpm build && pnpm start

pnpm test            # unit
pnpm test:e2e        # e2e (нужна БД)
pnpm smoke           # smoke против запущенного API

pnpm swagger:export  # openapi.json
pnpm check           # lint + typecheck
```

---

# 15. Как расширять

**Новый защищённый эндпоинт**

1. Создать DTO с class-validator.
2. Добавить метод в контроллер.
3. Если нужна роль — `@Roles(Role.ADMIN)`.
4. Если эндпоинт публичный — `@Public()`.
5. Если ответ содержит пользователя — `UserResponseDto.from()`.

**Новый пользователь**

Новый обычный аккаунт создаётся через `POST /api/v1/auth/register` с уникальными `username`,
`email` и паролем. Предсозданные demo-аккаунты и admin изменяются в `accounts` в
`prisma/seed.ts`; применить их можно командой `pnpm prisma:seed`.

**Сменить пароль существующему**

Поменять `SEED_*_PASSWORD` в `.env` и выполнить `pnpm prisma:seed` — upsert обновит хеш.

**Новая версия API**

Добавить `@Version('2')` на контроллер/метод. Старые `/api/v1` продолжат работать.

---

# 16. Нюансы и ограничения

- **Проверка сессии на каждом запросе** — осознанный трейд-офф: безопасность против одного лишнего запроса к БД.
- **Access-токен не хранится**, поэтому «отозвать» его можно только через сессию. Это и делает guard.
- **Refresh-токен в теле ответа**, а не в httpOnly-cookie. Для браузерного клиента безопаснее cookie + CSRF-защита; для мобильного/API — текущий вариант нормален.
- **Rate limit в памяти** — при нескольких инстансах лимиты будут отдельными; нужен Redis.
- **Swagger включён через `SWAGGER_ENABLED=true`**; в проде лучше выключить или закрыть basic-auth.
- **`openapi.json` статический** — после изменения контроллеров нужно перегенерировать `pnpm swagger:export`.
- **Секреты в `.env`** — файл в `.gitignore`; для продакшена лучше secret manager.

Если хочешь, могу дальше разобрать какой-то один сценарий ещё глубже — например, показать пошагово refresh с SQL-запросами или нарисовать полную диаграмму состояний сессии.
