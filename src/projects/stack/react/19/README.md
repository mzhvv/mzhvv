# react-19 — Auth Demo

Фронтенд к сервису `src/services/auth/nest`: быстрый вход под одним из трёх demo-пользователей,
обычный вход (в том числе для admin), регистрация, защищённые страницы и read-only список
пользователей для авторизованных пользователей.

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

Admin (`admin` / `Admin#2026`) остаётся в seed backend-а, но доступен только через обычную форму
`/login`. Первые три профиля показываются карточками на `/quick-login`. Пароли demo-аккаунтов
совпадают с сидом backend-а. В демо-режиме пароль подставляется автоматически;
`VITE_DEMO_MODE=false` очищает поле и требует ручной ввод.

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
| `/signup`          | публичный      | регистрация по username, email и паролю; после успеха вход и переход на `/` |
| `/auth`            | публичный      | редирект на `/quick-login`                      |
| `/auth/login`      | публичный      | редирект на `/quick-login`                      |
| `/dashboard`       | авторизованный | редирект на `/dashboard/users`                  |
| `/dashboard/users` | авторизованный | read-only таблица всех пользователей            |
| `/profile`         | авторизованный | свой профиль + сессия                           |
| `/profile/:userId` | авторизованный | профиль пользователя; сессия видна только себе  |

`/quick-login`, `/login` и `/signup` рендерятся внутри общего `AuthLayout`: слева
информационный блок, справа навигация и форма. `/`, `/profile` и `/dashboard/*` используют
`MainLayout` с sidebar. У `/dashboard` и `/dashboard/users` общий `DashboardLayout`:
`/dashboard` ведёт на список всех пользователей, клик по строке открывает `/profile/:userId`.

В футере sidebar для гостя показывается кнопка «Войти». Она открывает диалог с вкладками
**Quick login** и **Login**, ссылкой на регистрацию и возвратом на тот URL, с которого диалог
открыли (pathname + search + hash). После успешного входа диалог закрывается и происходит
переход на callback URL.

## Как работает авторизация

```text
/quick-login
  ├─ ProfilePicker (user1..3)
  │    └─ click -> /quick-login?profile=<user>, fields prefilled
  └─ QuickLoginForm (react-hook-form + zod)
       └─ POST /api/v1/auth/login
            └─ Redux: credentialsReceived(tokens, user)
                 ├─ localStorage: accessToken + refreshToken + user snapshot
                 └─ navigate('/dashboard')

/login
  └─ LoginForm -> POST /api/v1/auth/login (username or email)

/signup
  └─ RegisterForm -> POST /api/v1/auth/register
       ├─ backend creates USER and session
       └─ navigate('/')

App load
  └─ entities/session/ui/AuthProvider
       ├─ restoreStarted()
       ├─ accessToken -> GET /auth/me
       ├─ иначе refreshToken -> POST /auth/refresh
       ├─ иначе sessionCleared()
       └─ пока идёт проверка — FullPageLoader

Any API call
  └─ shared/api/base-api
       ├─ add Authorization: Bearer <access>
       ├─ on 401: one refresh for all parallel requests
       └─ refresh failed -> sessionCleared + ProtectedRoute -> /quick-login
```

- **Store** (`src/app/store/store.ts`) — собирает `session` slice + RTK Query reducer; сам slice живёт в `entities/session/model`.
- **Session entity** (`src/entities/session`) — `model/session-slice.ts` (state, actions, selectors),
  `model/hooks.ts` (`useSession`, `useCurrentUser`, `useIsAuthenticated`), `model/session-persistence.ts`
  (localStorage), `api/session-api.ts` (`login`, `refresh`, `me`, `logout`).
- **AuthProvider** (`src/entities/session/ui/AuthProvider`) — восстанавливает и валидирует сессию при
  старте приложения.
- **ProtectedRoute** (`src/app/routes/ProtectedRoute.tsx`) — не пускает анонимного пользователя
  на `/dashboard` и `/dashboard/users`.
- **Features** — `features/auth/login`, `features/auth/quick-login`,
  `features/auth/register` и `features/auth/logout` отвечают за пользовательские действия и формы;
  auth API и состояние токенов остаются в `entities/session`.
- **Shared API** (`src/shared/api/base-api.ts`) — базовый RTK Query клиент, Bearer и refresh.
- **Хранение** — ключ `auth-nest.session.v2`: токены + snapshot пользователя; при старте
  AuthProvider сверяет сессию с backend.

## Структура

```text
src/
├── app/
│   ├── main.tsx
│   ├── styles/index.css
│   ├── store/
│   │   ├── store.ts            # configureStore + rootReducer
│   │   └── index.ts
│   ├── providers/index.tsx     # Redux Provider + AuthProvider из entity
│   ├── routes/
│   │   └── ProtectedRoute.tsx
│   └── router.tsx
├── entities/
│   ├── user/
│   │   ├── model/types.ts      # User, UserRole
│   │   ├── model/demo-accounts.ts
│   │   └── ui/user-avatar.tsx
│   └── session/
│       ├── model/
│       │   ├── session-slice.ts
│       │   ├── hooks.ts
│       │   └── session-persistence.ts
│       ├── api/
│       │   ├── session-api.ts
│       │   └── types.ts
│       ├── ui/
│       │   └── AuthProvider/index.tsx
│       └── index.ts
├── features/
│   ├── auth/
│   │   ├── login/              # форма и сценарий входа
│   │   ├── quick-login/        # выбор demo-пользователя и быстрый вход
│   │   ├── register/           # форма и сценарий регистрации
│   │   └── logout/             # сценарий выхода
│   └── users/api/              # read-only users endpoint
├── widgets/
│   └── auth-dialog/            # композиция login/quick-login
├── pages/app/
│   ├── auth/
│   │   ├── layout/             # AuthLayout + AuthShell + AuthScreen
│   │   ├── quick-login/
│   │   ├── login/
│   │   └── signup/
│   ├── home/
│   ├── dashboard/
│   │   └── users/
│   └── layout/                 # MainLayout + sidebar
└── shared/
    ├── api/
    │   ├── base-api.ts         # fetchBaseQuery + refresh
    │   └── errors.ts
    ├── config/env.ts
    ├── lib/
    │   ├── redux/hooks.ts      # typed hooks, type-only import app/store
    │   ├── storage.ts
    │   ├── jwt.ts
    │   └── format.ts
    └── ui/
```

`entities` — доменные сущности и их модель/API.
`features` — пользовательские действия (login, quick-login, logout, register).
`widgets` — композиция фич; `pages` — экраны; `app` — провайдеры, роутер, защита роутов.
`shared` — базовый API-клиент, typed hooks и утилиты.

## Проверки

```bash
pnpm --filter react-19 check       # eslint + tsc -b
pnpm --filter react-19 build       # production build
```

Ручной сценарий проверки:

1. `/` без авторизации — главная открывается, приложение не падает.
2. `/quick-login` — выбрать User 1/2/3 (логин/пароль подставятся) → «Войти» → `/dashboard`.
3. Открыть меню аватара → «Сменить профиль» → снова `/quick-login`.
4. `/quick-login` → «Войти» → `/dashboard/users`, таблица пользователей; клик по строке → `/profile/:id`.
5. `/login` — войти по username/email; проверить `admin` обычной формой.
6. `/signup` — создать аккаунт с username, email и паролем; проверить сессию и переход на `/`.
7. Выйти → в футере sidebar «Войти» → диалог → вход → вернуться на исходный URL.
8. Перезагрузить `/dashboard` — сессия восстанавливается из localStorage без запроса `/auth/me`.
9. Проверить мобильную ширину (390px) — нет горизонтального скролла.
