# react-18

Тот же стек, что `react-19` (Vite 8 + TypeScript + Tailwind 4 + shadcn/Radix), но на **React 18.3.1**.
Нужен, чтобы держать UI-пакеты `@workspace/shadcn-ui*` совместимыми с предыдущим мажором React.

## Отличия от `react-19`

|                   | `react-19`                   | `react-18`                                          |
| ----------------- | ---------------------------- | --------------------------------------------------- |
| React / React DOM | 19.3.1                       | **18.3.1**                                          |
| Типы              | `@types/react@19`            | `@types/react@18`                                   |
| Роутер            | `react-router@8`             | **`react-router@7`** — v8 требует `react >= 19.2.7` |
| UI                | `@workspace/shadcn-ui-radix` | тот же пакет (peer `react >= 18`)                   |

Всё остальное совпадает: те же алиасы (`@app`, `@pages`, `@shared`, …), паттерн `RouteModule`
(`pages/*/index.ts` → `{ Page, Layout }`), общая тема `@workspace/shadcn-ui/globals.css`
и `@source` на radix-реестр.

## Скрипты

```bash
pnpm dev        # vite
pnpm build      # tsc -b && vite build
pnpm preview    # vite preview (используется `pnpm start` из корня)
pnpm lint
pnpm typecheck  # tsc -b (solution-style tsconfig проверяется только так)
pnpm check      # lint + typecheck
```

## Шрифты

`src/shared/lib/fonts.ts` подключается только ради side-effect: `@fontsource-variable/*`
регистрирует `@font-face`, а вручную созданные `<link rel="preload">` убирают мерцание при
первом рендере.
