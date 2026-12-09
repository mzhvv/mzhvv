# react-19 — Auth Demo

Фронтенд к сервису `src/services/auth/nest`: выбор профиля, вход по паролю, защищённые страницы
и read-only список пользователей для ADMIN.

Стек: **React 19 + Vite + Redux Toolkit/RTK Query + react-hook-form + zod + shadcn/ui (Radix) +
Tailwind CSS 4**.

## Запуск

```bash
# 1. backend (из корня репозитория)
pnpm --filter auth-nest db:setup
pnpm --filter auth-nest dev        # http://localhost:3001

# 2. frontend
pnpm --filter react-19 dev         # http://localhost:5173
```

Или `pnpm dev` из корня — Turborepo поднимет все приложения. Backend должен быть запущен: без него
экран логина покажет «Сервер авторизации недоступен».

Production-preview:

```bash
pnpm --filter react-19 build
pnpm --filter react-19 preview      # http://localhost:4173
```

Порт `4173` добавлен в `CORS_ORIGINS` backend-а.

## Профили

| Профиль | Логин   | Пароль       | Роль  |
| ------- | ------- | ------------ | ----- |
| User 1  | `user1` | `User1#2026` | USER  |
| User 2  | `user2` | `User2#2026` | USER  |
| User 3  | `user3` | `User3#2026` | USER  |
| Admin   | `admin` | `Admin#2026` | ADMIN |

Профили — карточки с иконками. Пароли совпадают с сидом backend-а. В демо-режиме пароль
подставляется автоматически; `VITE_DEMO_MODE=false` очищает поле и требует ручной ввод.

> Пароли демо-стенда лежат в бандле. Это осознанно для локального демо; в реальном продукте
> пароль никогда не должен попадать во фронтенд. Для production-подобной схемы лучше httpOnly
> cookies и backend-driven сессии.

## Переменные окружения

Скопируйте `.env.example` в `.env` (или задайте переменные при сборке):

```dotenv
VITE_API_URL=http://localhost:3001/api/v1
VITE_DEMO_MODE=true
```

Без `.env` используются те же значения по умолчанию.

## Маршруты

| Путь               | Доступ         | Что показывает                                  |
| ------------------ | -------------- | ----------------------------------------------- |
| `/`                | публичный      | главная страница                                |
| `/quick-login`     | публичный      | профили + форма; клик по профилю заполняет поля |
| `/login`           | публичный      | обычная форма логин/пароль                      |
| `/signup`          | публичный      | регистрация отключена: аккаунты создаются сидом |
| `/auth`            | публичный      | редирект на `/quick-login`                      |
| `/auth/login`      | публичный      | редирект на `/quick-login`                      |
| `/dashboard`       | авторизованный | профиль, состояние сессии, быстрые действия     |
| `/dashboard/users` | ADMIN          | read-only таблица пользователей                 |

`/quick-login`, `/login` и `/signup` рендерятся внутри общего `AuthLayout`: слева
информационный блок, справа навигация и форма. `/` и `/dashboard` используют `MainLayout`
с sidebar.

В футере sidebar для гостя показывается кнопка «Войти». Она открывает диалог с вкладками
**Quick login** и **Login**, ссылкой на регистрацию и возвратом на тот URL, с которого диалог
открыли (pathname + search + hash). После успешного входа диалог закрывается и происходит
переход на callback URL.

## Как работает авторизация

```text
/quick-login
  ├─ ProfilePicker (user1..3 + admin)
  │    └─ click -> /quick-login?profile=<user>, fields prefilled
  └─ QuickLoginForm (react-hook-form + zod)
       └─ POST /api/v1/auth/login
            └─ Redux: credentialsReceived(tokens, user)
                 ├─ localStorage: accessToken + refreshToken + user snapshot
                 └─ navigate('/dashboard')

App load
  └─ auth slice читает сохранённый snapshot
       ├─ валидные токены + user -> status='authenticated'
       └─ иначе -> status='anonymous'
       (никакого /auth/me при старте нет)

Any API call
  └─ baseQueryWithReauth
       ├─ add Authorization: Bearer <access>
       ├─ on 401: one refresh for all parallel requests
       └─ refresh failed -> clear session + guards redirect to /quick-login
```

- **Redux Store** (`src/app/store/index.ts`) — `auth` slice + RTK Query reducer, плюс listener
  middleware, который сохраняет/удаляет токены и user snapshot в localStorage.
- **Auth slice** (`src/features/auth/model/auth-slice.ts`) — `user`, `accessToken`,
  `refreshToken`, `status` (`authenticated | anonymous`). Статус вычисляется из localStorage
  синхронно, без bootstrap-запроса.
- **RTK Query** (`src/features/auth/api`) — `login`, `refresh`, `me`, `logout`; users endpoint —
  `src/features/users/api`. `baseQueryWithReauth` добавляет Bearer и обновляет токен при 401.
- **Форма** (`src/features/auth/quick-login`, `src/features/auth/login`) — zod-схема,
  `zodResolver`, `Field`/`FieldError` из shadcn, ошибки backend-а маппятся в `Alert`.
- **Переключение профиля** — `useSignOut` вызывает `/auth/logout`, очищает Redux/localStorage и
  возвращает на `/quick-login`. Если запрос не удался, локальная сессия всё равно очищается.
- **Хранение** — ключ `auth-nest.session.v2`: токены + snapshot пользователя. Snapshot нужен
  только для мгновенного UI; backend всё равно валидирует каждый запрос.

## Структура

```text
src/
├── app/                        # только инициализация приложения
│   ├── main.tsx
│   ├── store/index.ts          # store + persistence listener
│   ├── styles/index.css
│   ├── providers/index.tsx     # Redux Provider
│   └── router/
│       ├── index.tsx
│       └── guards/             # RequireAuth / RequireGuest
├── entities/                   # доменные сущности
│   ├── user/
│   │   ├── model/types.ts      # User, UserRole
│   │   ├── model/demo-accounts.ts
│   │   └── ui/user-avatar.tsx
│   └── session/model/types.ts  # Session (access/refresh tokens)
├── features/                   # использование сущностей
│   ├── auth/
│   │   ├── api/                # baseApi + auth endpoints + reauth
│   │   ├── model/              # auth slice + selectors
│   │   ├── login/              # обычная форма входа
│   │   ├── quick-login/        # форма и ProfilePicker
│   │   ├── signup/             # заглушка регистрации
│   │   └── logout/             # useSignOut
│   └── users/api/              # read-only users endpoint
├── widgets/
│   └── auth-dialog/            # диалог: композиция login/quick-login форм
├── pages/app/
│   ├── auth/
│   │   ├── layout/             # AuthLayout + AuthShell + AuthScreen
│   │   ├── quick-login/        # карточки профилей + форма
│   │   ├── login/              # логин/пароль
│   │   └── signup/             # регистрация отключена
│   ├── home/                   # публичная главная
│   ├── dashboard/
│   │   └── users/              # ADMIN-таблица
│   └── layout/                 # MainLayout + sidebar
└── shared/
    ├── api/                    # error mapping
    ├── config/env.ts
    ├── lib/
    │   ├── redux/hooks.ts      # typed useAppDispatch/useAppSelector
    │   ├── storage.ts
    │   ├── jwt.ts
    │   └── format.ts
    └── ui/                     # brand
```

`entities` — что такое `User` и `Session` (типы, демо-данные, аватар).
`features` — что с ними делают: вход, выход, запросы, хранение auth-состояния.
`app` не содержит API, guard-ов и auth-состояния: только вход, провайдеры, store и роутер.
Typed Redux hooks лежат в `shared/lib/redux`, чтобы features не импортировали `app`.
Импорт типов store в hooks — type-only, в runtime-графе зависимости нет.
Диалог входа — в `widgets`, потому что он компонует несколько feature-форм.

## Проверки

```bash
pnpm --filter react-19 check       # eslint + tsc -b
pnpm --filter react-19 build       # production build
```

Ручной сценарий проверки:

1. `/` без авторизации — главная открывается, приложение не падает.
2. `/quick-login` — нажать User 1/2/Admin (логин/пароль подставятся) → «Войти» → `/dashboard`.
3. Открыть меню аватара → «Сменить профиль» → снова `/quick-login`.
4. `/quick-login` → Admin → «Войти» → `/dashboard/users`, таблица из 4 аккаунтов.
5. `/login` — войти по логину/паролю.
6. Выйти → в футере sidebar «Войти» → диалог → вход → вернуться на исходный URL.
7. Перезагрузить `/dashboard` — сессия восстанавливается из localStorage без запроса `/auth/me`.
8. Проверить мобильную ширину (390px) — нет горизонтального скролла.
