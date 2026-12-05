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

| Путь               | Доступ                 | Что показывает                              |
| ------------------ | ---------------------- | ------------------------------------------- |
| `/`                | публичный              | редирект на `/auth`                         |
| `/home`            | публичный              | главная страница со ссылками на auth        |
| `/auth`            | только гость           | карточки профилей + форма                   |
| `/auth/login`      | только гость           | то же для выбранного `?profile=...`         |
| `/login`           | публичный              | редирект на `/auth/login`                   |
| `/dashboard`       | авторизованный         | профиль, состояние сессии, быстрые действия |
| `/dashboard/users` | авторизованный + ADMIN | read-only таблица пользователей             |

- `/` → `/auth`.
- `/auth?profile=user1` → `/auth/login?profile=user1`.
- Клик по карточке подставляет логин/пароль и ведёт на `/auth/login?profile=…`.
- `/home` не требует токенов, не делает API-запросов и содержит ссылки на `/auth`.

`RequireAuth` показывает загрузку во время восстановления сессии и редиректит на `/auth` без
токенов. `RequireGuest` не пускает авторизованного пользователя на `/auth` и `/auth/login`,
отправляя на `/dashboard`. `/dashboard/users` дополнительно проверяет роль и редиректит USER-а
на `/dashboard`.

## Как работает авторизация

```text
/
  └─ redirect -> /auth

/auth
  ├─ ProfilePicker (user1..3 + admin)
  │    └─ click -> /auth/login?profile=<user>, fields prefilled
  └─ LoginForm (react-hook-form + zod)
       └─ POST /api/v1/auth/login
            └─ Redux: credentialsReceived(tokens, user)
                 ├─ localStorage: accessToken + refreshToken (versioned key)
                 └─ navigate('/dashboard')

App load
  └─ SessionBootstrap
       ├─ accessToken -> GET /auth/me
       ├─ 401 -> POST /auth/refresh (single-flight) -> retry original request
       └─ no tokens -> sessionCleared()

Any API call
  └─ baseQueryWithReauth
       ├─ add Authorization: Bearer <access>
       ├─ on 401: one refresh for all parallel requests
       └─ refresh failed -> clear session + redirect via guards
```

- **Redux Store** (`src/app/store.ts`) — `auth` slice + RTK Query reducer, плюс listener middleware,
  который сохраняет/удаляет токены в localStorage.
- **Auth slice** (`src/entities/session/model/auth-slice.ts`) — `user`, `accessToken`,
  `refreshToken`, `status` (`idle | restoring | authenticated | anonymous`).
- **RTK Query** (`src/app/api`) — `login`, `refresh`, `me`, `logout`, `getUsers`.
  `baseQueryWithReauth` добавляет Bearer и обновляет токен при 401.
- **Форма** (`src/features/auth-login`) — zod-схема, `zodResolver`, `Field`/`FieldError` из
  shadcn, ошибки backend-а маппятся в человекочитаемый `Alert`.
- **Переключение профиля** — `useSignOut` вызывает `/auth/logout`, очищает Redux/localStorage и
  возвращает на `/auth`. Если запрос не удался, локальная сессия всё равно очищается.
- **Хранение** — только два токена, ключ `auth-nest.session.v1`; профиль всегда перезапрашивается
  через `/auth/me`, поэтому старые данные пользователя не залипают.

## Структура

```text
src/
├── app/
│   ├── api/                 # baseApi + auth/users endpoints + reauth
│   ├── guards/              # RequireAuth / RequireGuest
│   ├── store.ts             # Redux store + persistence listener
│   ├── hooks.ts             # typed useAppDispatch/useAppSelector
│   ├── session-bootstrap.tsx
│   ├── lazy-pages.ts        # route-level code splitting
│   └── router.tsx
├── entities/session/        # auth slice + selectors
├── features/
│   ├── auth-login/          # zod schema + login form
│   └── auth-logout/         # useSignOut
├── widgets/
│   ├── auth-shell/          # общий каркас auth-экранов
│   └── profile-picker/      # profile cards
├── pages/app/
│   ├── home/                # публичная главная
│   ├── auth/                # карточки профилей + форма
│   │   └── login/           # то же для ?profile=...
│   ├── dashboard/           # защищённый дашборд
│   │   └── users/           # ADMIN-таблица
│   └── layout.tsx           # sidebar-shell дашборда
└── shared/
    ├── api/                 # types + error mapping
    ├── config/env.ts
    ├── lib/                 # storage, jwt decode, format, demo accounts
    └── ui/                  # full-page loader, lazy page
```

Компоненты shadcn/ui добавлены в общий пакет
[`@workspace/shadcn-ui-radix`](../../../../packages/shadcn-ui/apps/radix): `card`, `input`,
`label`, `field`, `avatar`, `badge`, `alert`, `separator`, `skeleton`, `spinner`, `table`,
`dropdown-menu`, `radio-group`, `input-group`, `sidebar`, `sheet`, `tooltip`. Импорт — через
`@workspace/shadcn-ui-radix/components/<name>`.

`components.json` пакета использует package-aliases
(`@workspace/shadcn-ui-radix/components`, `.../hooks`, `.../lib/utils`), поэтому новые компоненты
shadcn генерируют импорты, которые Vite резолвит через `exports` пакета. Для хуков добавлен
экспорт `./hooks/*`.

## Проверки

```bash
pnpm --filter react-19 check       # eslint + tsc -b
pnpm --filter react-19 build       # production build
```

Ручной сценарий проверки:

1. `/home` без авторизации — главная открывается, приложение не падает, есть ссылки на auth.
2. `/` → редирект на `/auth`; нажать User 1/2/Admin (логин/пароль подставятся) → «Войти» → `/dashboard`.
3. Открыть меню аватара → «Сменить профиль» → снова `/auth`.
4. `/auth` → Admin → «Войти» → `/dashboard/users`, таблица из 4 аккаунтов.
5. Перезагрузить `/dashboard` — сессия восстанавливается.
6. Проверить мобильную ширину (390px) — нет горизонтального скролла.
