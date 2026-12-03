import { Outlet } from 'react-router';
import { AppHeader } from '@widgets/app-header/ui/app-header';

export default function MainLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-muted/20">
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t py-4 text-center text-xs text-muted-foreground">
        Auth Demo · NestJS + Prisma + React 19
      </footer>
    </div>
  );
}
