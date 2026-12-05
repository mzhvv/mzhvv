export default function HomePage() {
  return (
    <main className="font-mono text-xs">
      <header className="p-2">
        <div className="p-2">
          <h1>react-19</h1>
        </div>
      </header>
      <div className="p-2">coming soon...</div>
    </main>
  );
}

// import { ArrowRightIcon, KeyRoundIcon, ShieldCheckIcon, UsersIcon } from 'lucide-react';
// import { Link } from 'react-router';
// import { Avatar, AvatarFallback } from '@workspace/shadcn-ui-radix/components/avatar';
// import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
// import { Button } from '@workspace/shadcn-ui-radix/components/button';
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@workspace/shadcn-ui-radix/components/card';
// import { useAppSelector } from '@app/hooks';
// import { selectAuthStatus } from '@entities/session';
// import { demoAccounts } from '@shared/lib/demo-accounts';
// import { Brand } from '@shared/ui/brand';

// const FEATURES = [
//   {
//     icon: KeyRoundIcon,
//     title: 'JWT-сессия',
//     description: 'Access на 15 минут, refresh на 7 дней с ротацией.',
//   },
//   {
//     icon: ShieldCheckIcon,
//     title: 'Роли',
//     description: 'USER видит дашборд, ADMIN — ещё и список аккаунтов.',
//   },
//   {
//     icon: UsersIcon,
//     title: 'Redux Toolkit',
//     description: 'RTK Query хранит серверное состояние и обновляет токены.',
//   },
// ];

// export default function HomePage() {
//   const status = useAppSelector(selectAuthStatus);
//   const isAuthenticated = status === 'authenticated';

//   return (
//     <div className="flex min-h-svh flex-col bg-background">
//       <header className="border-b bg-background/85 backdrop-blur">
//         <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
//           <Link to="/home" aria-label="Auth Demo — на главную">
//             <Brand />
//           </Link>

//           <nav className="flex items-center gap-2" aria-label="Главная навигация">
//             {!isAuthenticated ? (
//               <Button asChild variant="ghost" size="sm">
//                 <Link to="/auth">Профили</Link>
//               </Button>
//             ) : null}
//             <Button asChild size="sm">
//               <Link to={isAuthenticated ? '/dashboard' : '/auth'}>
//                 {isAuthenticated ? 'Дашборд' : 'Войти'}
//                 <ArrowRightIcon data-icon="inline-end" />
//               </Link>
//             </Button>
//           </nav>
//         </div>
//       </header>

//       <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-12">
//         <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
//           <div className="flex flex-col gap-5">
//             <Badge variant="secondary" className="w-fit">
//               React 19 · Redux Toolkit
//             </Badge>
//             <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
//               Auth Demo с входом по профилям
//             </h1>
//             <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
//               Публичная главная, отдельный экран выбора профиля и защищённый дашборд. Без
//               авторизации приложение работает: открывайте главную и экран входа, а защищённые
//               маршруты аккуратно перенаправят на авторизацию.
//             </p>

//             <div className="flex flex-wrap gap-3">
//               <Button asChild size="lg">
//                 <Link to={isAuthenticated ? '/dashboard' : '/auth'}>
//                   {isAuthenticated ? 'Открыть дашборд' : 'Выбрать профиль'}
//                   <ArrowRightIcon data-icon="inline-end" />
//                 </Link>
//               </Button>
//               <Button asChild variant="outline" size="lg">
//                 <Link to="/auth">Быстрый вход</Link>
//               </Button>
//             </div>

//             <p className="text-xs text-muted-foreground">
//               4 демо-аккаунта · пароли подставлены в demo-режиме · backend на :3001
//             </p>
//           </div>

//           <Card>
//             <CardHeader>
//               <CardTitle>Демо-профили</CardTitle>
//               <CardDescription>
//                 {isAuthenticated
//                   ? 'Сессия уже активна. Откройте дашборд или смените профиль там.'
//                   : 'Выберите аккаунт напрямую или откройте общий экран авторизации.'}
//               </CardDescription>
//             </CardHeader>

//             <CardContent className="flex flex-col gap-2">
//               {demoAccounts.map((account) => {
//                 const Icon = account.icon;

//                 return (
//                   <Link
//                     key={account.username}
//                     to={`/auth?profile=${encodeURIComponent(account.username)}`}
//                     className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-muted/50"
//                   >
//                     <Avatar className="size-9">
//                       <AvatarFallback className="[&_svg]:size-4">
//                         <Icon />
//                       </AvatarFallback>
//                     </Avatar>
//                     <span className="flex min-w-0 flex-col">
//                       <span className="truncate text-sm font-medium">{account.label}</span>
//                       <span className="truncate text-xs text-muted-foreground">
//                         @{account.username}
//                       </span>
//                     </span>
//                     <Badge
//                       variant={account.role === 'ADMIN' ? 'default' : 'secondary'}
//                       className="ml-auto"
//                     >
//                       {account.role}
//                     </Badge>
//                   </Link>
//                 );
//               })}
//             </CardContent>
//           </Card>
//         </section>

//         <section className="grid gap-4 sm:grid-cols-3" aria-label="Возможности">
//           {FEATURES.map((feature) => {
//             const Icon = feature.icon;

//             return (
//               <Card key={feature.title}>
//                 <CardHeader>
//                   <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
//                     <Icon />
//                   </span>
//                   <CardTitle>{feature.title}</CardTitle>
//                   <CardDescription>{feature.description}</CardDescription>
//                 </CardHeader>
//               </Card>
//             );
//           })}
//         </section>
//       </main>

//       <footer className="border-t py-4 text-center text-xs text-muted-foreground">
//         Auth Demo · NestJS + Prisma + React 19
//       </footer>
//     </div>
//   );
// }
