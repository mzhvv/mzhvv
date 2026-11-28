import { TestBlock } from '@shared/ui/blocks/test-block';
import { Button } from '@shared/ui/components/button';

export default function HomePage() {
  return (
    <main className="flex min-h-svh flex-col">
      <section className="flex grow flex-col items-center justify-center gap-8 p-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-semibold text-balance">mzhvv UI</h1>
          <p className="text-sm text-pretty text-muted-foreground">
            Реестр компонентов и блоков для shadcn CLI
          </p>
          <Button asChild variant="outline" className="mt-2">
            <a href="https://github.com/mzhvv/mzhvv" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </Button>
        </div>

        <TestBlock
          text="установлен через pnpm dlx shadcn@latest add mzhvv/mzhvv/test-block"
          className="w-full max-w-md"
        />
      </section>
    </main>
  );
}
