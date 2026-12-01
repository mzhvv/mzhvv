# typescript-config

Общие `tsconfig`-базы, по той же схеме, что и [`eslint-config`](../eslint-config/README.md):
`typescript-config-<target>-<мажор TypeScript>`.

| Каталог               | Пакет                                 | Кому                                                          |
| --------------------- | ------------------------------------- | ------------------------------------------------------------- |
| [`vite/5/`](./vite/5) | `@workspace/typescript-config-vite-5` | Vite-приложения: `tsconfig.app.json` + `tsconfig.node.json`   |
| [`next/5/`](./next/5) | `@workspace/typescript-config-next-5` | Next App Router: `tsconfig.json`                              |
| [`pkg/5/`](./pkg/5)   | `@workspace/typescript-config-pkg-5`  | пакеты `src/packages/**` (строже: `noUncheckedIndexedAccess`) |

## Что живёт здесь, а что в проекте

В пакет вынесены только **`compilerOptions`**, одинаковые для всех проектов этого типа. В самих
проектах остаётся то, что зависит от расположения файлов:

- `paths` — алиасы резолвятся относительно конфига, который их объявляет, поэтому в общую базу они
  не выносятся;
- `include` / `exclude`;
- `tsBuildInfoFile` — путь к кешу конкретного проекта;
- solution-файл `tsconfig.json` с `references` (у Vite-приложений).

## Использование

Vite-приложение — два конфига поверх общей базы:

```json
// tsconfig.app.json
{
  "extends": "@workspace/typescript-config-vite-5/tsconfig.app.json",
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
```

```json
// tsconfig.node.json
{
  "extends": "@workspace/typescript-config-vite-5/tsconfig.node.json",
  "compilerOptions": { "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo" },
  "include": ["vite.config.ts"]
}
```

Next-приложение:

```json
{
  "extends": "@workspace/typescript-config-next-5/tsconfig.json",
  "compilerOptions": { "incremental": true, "paths": { "@/*": ["./src/*"] } },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Пакет монорепо:

```json
{
  "extends": "@workspace/typescript-config-pkg-5/tsconfig.base.json",
  "compilerOptions": { "paths": { "@/*": ["./src/*"] } },
  "include": ["src"]
}
```

## Почему мажор в имени

У TypeScript сейчас один мажор на весь монорепо (5.9.x), поэтому ветки `5` пока идентичны по
версии — суффикс фиксирует это явно и позволит добавить `6`, когда понадобится, не переименовывая
пакеты. В отличие от ESLint, где 9 и 10 действительно несовместимы, здесь разделение
подготовительное.

Пакеты не имеют собственных скриптов проверки: JSON-файлы валидируются тем, что их читает `tsc`
в потребляющих проектах (`pnpm check` покрывает это).
