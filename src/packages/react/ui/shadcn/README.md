src/packages/react/ui/shadcn - у пакета двойное назночение

`@workspace/shadcn-ui`
`@workspace/shadcn-ui-base`
`@workspace/shadcn-ui-radix`

1 Наследование `"@workspace/*": "workspace:*"`

src/projects/stack/next-16 - base
src/projects/stack/react-19 - radix

2 Использование через `"shadcn": "^4.23.1"` + `components.json`

src/projects/examples/ui/shadcn-reuse - устанавливаеться через github (radix)

Проблема

src/packages/react/ui/shadcn/apps/radix/src/blocks/test-block/index.tsx
import { Button } from '@workspace/shadcn-ui-radix/components/button'; - ты меняеть на ето
import { Button } from 'src/components/button'; - а должно быть вот так по стандарту!
