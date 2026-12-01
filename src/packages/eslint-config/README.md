# eslint-config

Общие flat-конфиги ESLint для монорепозитория. Схема каталогов и имён —
`eslint-config-<target>-<мажор ESLint>`:

| Каталог                              | Пакет                              | Кому                                      |
| ------------------------------------ | ---------------------------------- | ----------------------------------------- |
| [`vite/9/`](./vite/9/package.json)   | `@workspace/eslint-config-vite-9`  | Vite-приложение на ESLint 9 — `react/18`  |
| [`vite/10/`](./vite/10/package.json) | `@workspace/eslint-config-vite-10` | Vite-приложение на ESLint 10 — `react/19` |
| [`next/9/`](./next/9/package.json)   | `@workspace/eslint-config-next-9`  | App Router-приложение — `next/16`         |
| [`pkg/10/`](./pkg/10/package.json)   | `@workspace/eslint-config-pkg-10`  | пакеты `src/packages/**` (не приложения)  |

## Чем ветки отличаются

- **`vite`** — React-приложение: правила хуков + `react-refresh` (Fast Refresh), игнор `dist`.
  Экспортирует `createAppConfig({ ignores })`, а дефолт — уже собранный конфиг.
- **`pkg`** — пакеты монорепо (библиотеки компонентов, утилиты, конфиг-пакеты): те же правила,
  но **без** `react-refresh` — файлы вроде `button.tsx` экспортируют не только компоненты
  (`Button` + `buttonVariants`), и `only-export-components` на них валится. Игноры — служебные
  каталоги пакета; JS-файлы линтуются с `globals.node`, TS/TSX — с `globals.browser`.
- **`next`** — правила приходят из `eslint-config-next` (TS, React, a11y, import-порядок).
  Накладывать общий конфиг сверху смысла нет: дубли правил и конфликт парсеров.

Мажор ESLint нельзя задать диапазоном в одном пакете: `@eslint/js`, `eslint` и плагины должны
совпадать по мажору с раннером в потребляющем пакете. Отсюда `-9` и `-10` в именах.

## Зависимости конфиг-пакетов

- **`dependencies`** — всё, что конфиг импортирует в рантайме: `@eslint/js`, `typescript-eslint`,
  `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `eslint-config-next`.
  Без них пакет не загрузится — поэтому это не devDependencies.
- **`peerDependencies`** — `eslint` (мажор совпадает с суффиксом имени: `^9` или `^10`) и
  `typescript`: раннер и парсер приходят от потребителя, чтобы не появлялось второй копии.
- **`devDependencies`** — только для собственного линта пакета: `eslint` для запуска `eslint .`
  и то, что нужно исключительно его `eslint.config.*`.

Если добавляете импорт в `src/index.*` — добавляйте пакет в `dependencies`, а не в devDependencies,
иначе конфиг сломается при изоляции или `--prod` установке.

## Использование

Пакет монорепо:

```js
// eslint.config.js
export { default } from '@workspace/eslint-config-pkg-10';
```

Vite-приложение:

```js
// eslint.config.js
import { createAppConfig } from '@workspace/eslint-config-vite-10';

export default createAppConfig();
```

Next-приложение:

```js
// eslint.config.mjs
export { default } from '@workspace/eslint-config-next-9';
```

Общий стиль для потребителей: у приложения/пакета остаётся только ре-экспорт, а зависимости на
плагины и `eslint-config-next` живут здесь.
