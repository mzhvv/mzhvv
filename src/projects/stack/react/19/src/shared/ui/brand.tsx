import { ShieldCheckIcon } from 'lucide-react';

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground [&_svg]:size-5">
        <ShieldCheckIcon />
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-semibold">Auth Demo</span>
        <span className="text-xs text-muted-foreground">NestJS · Prisma · React 19</span>
      </span>
    </div>
  );
}
