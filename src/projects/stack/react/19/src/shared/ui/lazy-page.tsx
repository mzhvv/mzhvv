import { Suspense, type ReactNode } from 'react';
import { Spinner } from '@workspace/shadcn-ui-radix/components/spinner';

export function LazyPage({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <Spinner className="size-6" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
