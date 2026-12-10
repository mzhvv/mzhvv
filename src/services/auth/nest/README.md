# auth-nest

Сервис авторизации: **NestJS 12 + Prisma ORM 7 + PostgreSQL (Neon)**.

Пользователи только читаются и заводятся сидом — эндпоинтов создания/удаления/редактирования
пользователей нет. В базе предсозданы `admin`, `user1`, `user2`, `user3`.

## Стек

| Слой           | Технология                                             |
| -------------- | ------------------------------------------------------ |
| HTTP           | NestJS 12 (ESM), Express 5                             |
| ORM            | Prisma ORM 7 + `@prisma/adapter-pg` (Rust-free client) |
| БД             | PostgreSQL 15, Neon                                    |
| Аутентификация | JWT (access + refresh), bcrypt                         |
| Документация   | Swagger / OpenAPI — `/docs`                            |
| Валидация      | class-validator + zod (переменные окружения)           |
| Тесты          | `node:test`, `@nestjs/testing`, Supertest              |

## Почему Neon, а не Prisma Postgres

В задании было два набора строк подключения. Выбран **Neon**:

- это обычный PostgreSQL без привязки к клиенту Prisma: есть и pooled-хост (PgBouncer) для
  приложения, и прямой хост для миграций;
- `prisma migrate` работает через прямой URL, приложение — через пулер, без дополнительных
  расширений и вендорских протоколов;
- база `neondb` уже используется (в `public` лежит таблица `tasks`), поэтому сервис не трогает
  чужие объекты и живёт в отдельной схеме `auth` (см. ниже).

Prisma Postgres оставлен нетронутым. Чтобы переехать на него, достаточно поменять в `.env`:

```dotenv
DATABASE_URL="postgres://...@pooled.db.prisma.io:5432/postgres?sslmode=require"
DIRECT_URL="postgres://...@db.prisma.io:5432/postgres?sslmode=require"
```

и выполнить `pnpm prisma:deploy && pnpm prisma:seed`.

## Быстрый старт

```bash
# из корня монорепозитория
pnpm install

cd src/services/auth/nest
cp .env.example .env        # файл .env уже создан в этом рабочем каталоге
pnpm db:setup               # миграции + сид пользователей
pnpm dev                    # http://localhost:3001/api/v1
```

Swagger UI: <http://localhost:3001/docs>, OpenAPI JSON: <http://localhost:3001/docs-json>.

## Swagger / OpenAPI

- **UI:** <http://localhost:3001/docs> — кнопка **Authorize** принимает `accessToken` из логина.
- **JSON:** <http://localhost:3001/docs-json>.
- **Статический файл:** `openapi.json` в корне проекта, генерируется командой:

```bash
pnpm swagger:export   # build + openapi.json
```

Спека содержит теги `auth`/`users`/`system`, именованную Bearer-схему, примеры запросов и
ответов, все реальные коды ошибок (`400`, `401`, `403`, `429`, `500`, `503`), общий заголовок
`X-Request-Id` и сервер `http://localhost:3001`.

Проверка живого сервиса (в отдельном терминале):

```bash
pnpm smoke
```

Скрипт проверяет health, логин, `/me`, роли, ротацию refresh-токена, reuse detection, немедленный
отзыв access-токена и logout — 16 проверок.

### Тесты

```bash
pnpm test        # unit: AuthService с mock-репозиториями, БД не нужна
pnpm test:e2e    # Supertest: полный HTTP-стек + реальная БД (нужны .env и сид)
```

E2E поднимает `AppModule` через `@nestjs/testing`, применяет тот же `configureApp()`, что и
production, и ходит в API через Supertest. Перед запуском должен быть выполнен `pnpm db:setup`.

### Запуск из корня монорепозитория

```bash
pnpm --filter auth-nest db:setup
pnpm --filter auth-nest dev       # порт 3001
pnpm --filter auth-nest smoke
pnpm --filter auth-nest test
```

`pnpm dev` из корня поднимает все приложения Turborepo; у `auth-nest` зафиксирован порт `3001`,
чтобы не конфликтовать с `next-16` (3000) и Vite-приложениями (5173/5174).

## Учётные записи

Пароли задаются в `.env` (`SEED_*_PASSWORD`) и хешируются bcrypt при сиде. Значения по умолчанию:

| username | email               | password     | role  |
| -------- | ------------------- | ------------ | ----- |
| `admin`  | `admin@example.com` | `Admin#2026` | ADMIN |
| `user1`  | `user1@example.com` | `User1#2026` | USER  |
| `user2`  | `user2@example.com` | `User2#2026` | USER  |
| `user3`  | `user3@example.com` | `User3#2026` | USER  |

Логин принимает **username или email**. Повторный `pnpm prisma:seed` идемпотентен: обновляет
пароли/роли/email по username, дубликатов не создаёт.

Пароль в JSON не попадает никогда: `passwordHash` не выбирается из БД наружу, а ответы
собираются через `UserResponseDto.from()`, где перечислены только публичные поля.

## API

Префикс — `/api`, версия — URI (`/api/v1`). `GET /api/health` версионирован как нейтральный,
чтобы им могли пользоваться ops-пробы, не привязанные к версии API.

| Метод  | Маршрут                | Доступ            | Назначение                       |
| ------ | ---------------------- | ----------------- | -------------------------------- |
| `GET`  | `/api/health`          | публичный         | health + `SELECT 1` к БД         |
| `POST` | `/api/v1/auth/login`   | публичный, 5/мин  | логин, выдаёт пару токенов       |
| `POST` | `/api/v1/auth/refresh` | публичный, 20/мин | ротация refresh-токена           |
| `POST` | `/api/v1/auth/logout`  | Bearer            | отзыв текущей сессии, `204`      |
| `GET`  | `/api/v1/auth/me`      | Bearer            | текущий пользователь             |
| `GET`  | `/api/v1/users`        | Bearer + `ADMIN`  | список пользователей (read-only) |

### Примеры

```bash
# логин
curl -s -X POST http://localhost:3001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"login":"admin","password":"Admin#2026"}'

# профиль
curl -s http://localhost:3001/api/v1/auth/me -H "Authorization: Bearer <ACCESS_TOKEN>"

# список пользователей (только ADMIN)
curl -s http://localhost:3001/api/v1/users -H "Authorization: Bearer <ACCESS_TOKEN>"

# обновление пары токенов
curl -s -X POST http://localhost:3001/api/v1/auth/refresh \
  -H 'Content-Type: application/json' \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'

# выход
curl -s -o /dev/null -w '%{http_code}\n' -X POST http://localhost:3001/api/v1/auth/logout \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

Ответ логина:

```json
{
  "accessToken": "…",
  "refreshToken": "…",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": {
    "id": "…",
    "username": "admin",
    "email": "admin@example.com",
    "displayName": "Administrator",
    "role": "ADMIN",
    "isActive": true,
    "lastLoginAt": "2026-12-02T01:33:53.849Z",
    "createdAt": "…",
    "updatedAt": "…"
  }
}
```

Ошибки имеют единый вид (глобальный `AllExceptionsFilter`):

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

`X-Request-Id` можно передать свой (до 128 символов) — он вернётся в заголовке и попадёт в логи.

## Как устроена авторизация

- **Access token** — JWT на 15 минут (`JWT_ACCESS_TTL_SECONDS`). Payload минимальный: `sub`,
  `sid`, `typ: "access"`. Ни email, ни роли, ни тем более пароля в токене нет.
- **Refresh token** — JWT на 7 дней (`JWT_REFRESH_TTL_SECONDS`), отдельный секрет, `typ:
"refresh"`. Оба типа токенов подписаны с `iss`/`aud` (`JWT_ISSUER`, `JWT_AUDIENCE`).
- **Сессии** — на каждый логин создаётся строка в `auth.sessions`; в БД лежит только
  SHA-256 хеш refresh-токена, срок и метаданные (IP, User-Agent).
- **Проверка на каждом запросе** — `JwtAuthGuard` после проверки подписи загружает сессию и
  пользователя из БД. Поэтому logout и ротация refresh-токена делают старый access-токен
  недействительным сразу, а не через 15 минут. Цена — один индексированный запрос к БД на
  защищённый запрос.
- **Ротация** — `POST /auth/refresh` в одной транзакции помечает старую сессию отозванной и
  создаёт новую. Гонка двух одновременных refresh разрешается через `updateMany` с условием
  `revokedAt IS NULL`: выигрывает ровно один.
- **Reuse detection** — повторное использование уже ротированного refresh-токена трактуется как
  кража: отзываются **все** сессии пользователя.
- **Logout** — отзывает сессию из `sid`; после этого не работают ни refresh, ни старый access.
- **Гарды** — глобальные `ThrottlerGuard` → `JwtAuthGuard` → `RolesGuard`. Публичные маршруты
  помечаются `@Public()`, роли — `@Roles(Role.ADMIN)`.
- **Пароли** — bcrypt, cost 12 (`BCRYPT_ROUNDS`), максимум 72 символа (ограничение bcrypt).
- **Защита от перебора** — 5 попыток логина в минуту с IP (настраивается в
  `auth.controller.ts`), глобально 300 запросов/мин. Для неизвестного логина всё равно
  выполняется bcrypt-сравнение с dummy-хешем, чтобы не палить существование аккаунта по времени.
- **Прочее** — helmet + CSP, CORS по списку `CORS_ORIGINS`, `ValidationPipe` с `whitelist` и
  `forbidNonWhitelisted`, Swagger, request-id и лог одной строкой на запрос.

## Best practices NestJS

Что применено из чек-листа `nestjs-best-practices`:

| Категория      | Реализация                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| Architecture   | feature-модули (`auth`, `users`, `prisma`, `config`), репозитории, без циклических связей                      |
| Single         | `AuthService` — только сценарии; JWT — `TokenService`; БД — `SessionRepository`/`UsersRepository`              |
| DI             | конструкторная инъекция, глобальные `PrismaModule`/`AppConfigModule`, без service locator                      |
| Error handling | глобальный `AllExceptionsFilter`, только `HttpException`, обработчики `unhandledRejection`/`uncaughtException` |
| Security       | guard + проверка сессии в БД, minimal JWT payload, `iss`/`aud`, валидация, rate limit, CSP                     |
| Performance    | `select` только нужных полей, индексы, пул соединений, async lifecycle hooks                                   |
| Testing        | unit через `@nestjs/testing` с mock-репозиториями, e2e через Supertest                                         |
| Database       | Prisma Migrate, транзакции для ротации, индексы `userId`/`expiresAt`, без N+1                                  |
| API design     | response DTO + `ClassSerializerInterceptor`, global pipes, URI versioning, logging interceptor                 |
| DevOps         | `ConfigModule` + zod, graceful shutdown, request-id, health с реальным запросом к БД                           |

Осознанные отличия:

- **Не используется `@nestjs/passport`** — кастомный guard из официального примера делает то же
  самое, но вдобавок проверяет сессию в БД. Passport не нужен для одного JWT-стратегии.
- **Не используется `@nestjs/terminus`** — единственная зависимость — PostgreSQL; readiness
  проверяется одним `SELECT 1`, liveness-эндпоинт не нужен.
- **Нет кеширования пользователей/сессий** — кеш противоречит мгновенному отзыву доступа.
- **Нет очередей и микросервисов** — в сервисе нет фоновых задач.
- Rate limit хранится в памяти процесса — для нескольких реплик нужен Redis-storage.

## База данных

Схема Prisma: `prisma/schema.prisma`, генератор `prisma-client` кладёт клиент в
`src/generated/prisma` (каталог в `.gitignore`, генерируется командами `build`/`dev`/`prisma:generate`).

Сервис работает в отдельной схеме **`auth`**:

```text
auth.users      — пользователи (username/email уникальны, role, isActive, lastLoginAt)
auth.sessions   — refresh-сессии (хеш токена, expiresAt, revokedAt, userAgent, ipAddress)
auth."Role"     — enum ADMIN | USER
```

Схема выбрана специально: в `public` уже есть таблица `tasks` другого приложения. `public` не
затрагивается.

### Миграции

```bash
pnpm prisma:migrate     # создать/применить миграцию в development
pnpm prisma:deploy      # применить готовые миграции (prod/CI)
pnpm prisma:seed        # заново засидить admin/user1/user2/user3
pnpm prisma:studio      # Prisma Studio
```

В каталоге уже лежит `prisma/migrations/20261202043000_init/migration.sql`.

В текущей `neondb` таблица `public.tasks` существовала до проекта, поэтому Prisma не давала
применить первую миграцию (P3005) и требовала reset всей базы. Вместо удаления чужих данных
миграция была применена напрямую и помечена как applied (`prisma migrate resolve --applied`):

```bash
prisma db execute --file prisma/migrations/20261202043000_init/migration.sql
prisma migrate resolve --applied 20261202043000_init
```

`prisma migrate status` показывает `Database schema is up to date!`, дальнейший `migrate dev`
работает штатно. На **чистой** базе ничего этого не нужно — достаточно `pnpm db:setup`.

## Переменные окружения

| Переменная                | Обязательна | По умолчанию           | Назначение                                      |
| ------------------------- | ----------- | ---------------------- | ----------------------------------------------- |
| `NODE_ENV`                | нет         | `development`          | окружение                                       |
| `PORT`                    | нет         | `3001`                 | порт HTTP                                       |
| `DATABASE_URL`            | да          | —                      | pooled PostgreSQL для приложения                |
| `DIRECT_URL`              | для CLI     | —                      | прямой PostgreSQL для migrate/seed/studio       |
| `JWT_ACCESS_SECRET`       | да          | —                      | секрет access-токенов (≥32 символов)            |
| `JWT_REFRESH_SECRET`      | да          | —                      | секрет refresh-токенов (≥32 символов)           |
| `JWT_ACCESS_TTL_SECONDS`  | нет         | `900`                  | время жизни access-токена                       |
| `JWT_REFRESH_TTL_SECONDS` | нет         | `604800`               | время жизни refresh-токена                      |
| `JWT_ISSUER`              | нет         | `auth-nest`            | `iss` в токенах                                 |
| `JWT_AUDIENCE`            | нет         | `auth-nest-api`        | `aud` в токенах                                 |
| `BCRYPT_ROUNDS`           | нет         | `12`                   | cost bcrypt (10–15)                             |
| `CORS_ORIGINS`            | нет         | 3000, 5173, 5174, 4173 | список origin через запятую или `*`             |
| `TRUST_PROXY`             | нет         | `false`                | доверять `X-Forwarded-For` (за прокси — `true`) |
| `SWAGGER_ENABLED`         | нет         | `false`                | включить `/docs`                                |
| `SEED_*_PASSWORD`         | нет         | см. таблицу выше       | пароли сида                                     |

Секреты генерируются так: `openssl rand -base64 48`. Валидация env — zod, при ошибке приложение
не стартует и печатает список проблемных переменных.

## Скрипты

| Команда               | Что делает                                  |
| --------------------- | ------------------------------------------- |
| `pnpm dev`            | `prisma generate` + `nest start --watch`    |
| `pnpm build`          | `prisma generate` + `nest build` в `dist/`  |
| `pnpm start`          | запуск собранного `dist/main.js`            |
| `pnpm test`           | unit-тесты (mock-репозитории, без БД)       |
| `pnpm test:e2e`       | Supertest e2e против реальной БД            |
| `pnpm lint`           | ESLint (flat config, typescript-eslint)     |
| `pnpm typecheck`      | `tsc --noEmit`                              |
| `pnpm check`          | lint + typecheck                            |
| `pnpm swagger:export` | build + `openapi.json`                      |
| `pnpm smoke`          | smoke-проверка запущенного API              |
| `pnpm db:setup`       | migrate deploy + seed                       |
| `pnpm prisma:*`       | generate / migrate / deploy / seed / studio |

## Структура

```text
services/auth/nest/
├── prisma/
│   ├── schema.prisma              # модели User/Session, схема auth
│   ├── migrations/…/migration.sql # начальная миграция
│   └── seed.ts                    # admin, user1..3 (идемпотентно)
├── prisma.config.ts               # Prisma CLI: DIRECT_URL, seed, migrations
├── openapi.json                   # статическая OpenAPI-спека (swagger:export)
├── scripts/
│   ├── smoke.mjs                  # smoke-проверка живого API
│   └── export-openapi.mjs         # генерация openapi.json
├── test/
│   ├── unit/                      # AuthService с mock-репозиториями
│   └── e2e/                       # Supertest по полному HTTP-стеку
└── src/
    ├── main.ts                    # bootstrap, обработчики process
    ├── bootstrap.ts               # helmet/CSP, CORS, prefix, versioning, pipes, Swagger
    ├── app.module.ts              # глобальные filter/interceptors/guards
    ├── app.controller.ts          # GET /api/health (version-neutral)
    ├── auth/
    │   ├── auth.controller.ts     # login / refresh / logout / me
    │   ├── auth.service.ts        # сценарии логина, ротации, logout
    │   ├── services/token.service.ts      # JWT sign/verify, хеширование
    │   ├── repositories/session.repository.ts # сессии + транзакция ротации
    │   ├── guards/                # JwtAuthGuard, RolesGuard
    │   ├── decorators/            # @CurrentUser
    │   ├── dto/                   # login/refresh/auth response DTO
    │   └── types/                 # payload/result/request-типы
    ├── users/
    │   ├── dto/user-response.dto.ts
    │   ├── users.repository.ts    # Prisma-запросы
    │   ├── users.service.ts       # read-only доменные операции
    │   └── users.controller.ts    # ADMIN-список
    ├── common/
    │   ├── filters/               # AllExceptionsFilter
    │   ├── interceptors/          # LoggingInterceptor
    │   ├── middleware/            # request-id
    │   └── decorators/            # @Public, @Roles
    ├── prisma/                    # PrismaService (adapter-pg) + модуль
    ├── config/                    # zod-валидация env, типизированный AppConfig
    └── generated/prisma/          # сгенерированный клиент (gitignored)
```

## Ограничения и что можно улучшить

- Создание/удаление/редактирование пользователей намеренно отсутствует; новые аккаунты — только
  через сид. Если понадобится админка, добавьте отдельный модуль с `@Roles(Role.ADMIN)`.
- Rate limit хранится в памяти процесса. При нескольких репликах нужен общий storage
  (`@nestjs/throttler` поддерживает Redis).
- Проверка сессии на каждом запросе добавляет один запрос к БД. Для очень высоких нагрузок можно
  кешировать активные сессии в Redis с коротким TTL, но это ослабляет мгновенный отзыв.
- E2E-тесты используют рабочую БД и требуют `pnpm db:setup`; для CI лучше поднять отдельную
  тестовую базу/схему и прогонять миграции в `beforeAll`.
- Нет структурированного JSON-логирования (pino) и распределённого трейсинга — request-id уже
  есть, при необходимости добавляется `nestjs-pino`/OpenTelemetry.
