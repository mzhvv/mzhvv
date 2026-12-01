# @workspace/eslint-*-config

Общие flat-конфиги ESLint для монорепозитория, разделённые по мажору ESLint:

| Каталог                    | Пакет                         | Кому                                                                  |
| -------------------------- | ----------------------------- | --------------------------------------------------------------------- |
| [`9/`](./9/package.json)   | `@workspace/eslint-9-config`  | стекам на старом тулчейне (`react-18`); тот же мажор, что у `next-16` |
| [`10/`](./10/package.json) | `@workspace/eslint-10-config` | современным стекам (`react-19`) и пакетам реестра shadcn              |

## Зачем два пакета, а не один

Мажор ESLint нельзя задать диапазоном в одном пакете: `@eslint/js`, `eslint` и плагины должны
совпадать по мажору с раннером в потребляющем пакете. Отсюда — две версии одного конфига.

Правило `react-refresh` из Vite-шаблона живёт **только** в `createAppConfig()`: файлы реестра
shadcn экспортируют не только компоненты (`Button` + `buttonVariants`), и это правило на них
валится.

## Использование

Пакет реестра (только компоненты, без `react-refresh`):

```js
// eslint.config.js
export { default } from '@workspace/eslint-10-config';
```

Vite-приложение (с `react-refresh`):

```js
// eslint.config.js
import { createAppConfig } from '@workspace/eslint-10-config';

export default createAppConfig();
```

`next-16` эти пакеты не использует: у него собственный `eslint-config-next`, который уже включает
TS, React, a11y и import-правила; наложение нашего конфига дало бы дубли и конфликты парсеров.
ESLint там при этом тот же — 9.x.
