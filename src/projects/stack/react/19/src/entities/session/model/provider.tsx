import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useAppDispatch } from '@shared/lib/redux';
import { FullPageLoader } from '@shared/ui/full-page-loader';
import { fetchSession } from './slice-store/fetch-session';

/**
 * App-level provider only starts session restoration and gates the tree while
 * it runs. The session lifecycle itself lives in entities/session (fetchSession).
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const started = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (started.current) {
      return;
    }

    started.current = true;

    void dispatch(fetchSession()).finally(() => setReady(true));
  }, [dispatch]);

  if (!ready) {
    return <FullPageLoader label="Проверяем сохранённую сессию…" />;
  }

  return <>{children}</>;
}
