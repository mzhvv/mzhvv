import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '@workspace/shadcn-ui-radix/components/button';

const ImmediateRedirect = ({ to }: { to: string }) => <Navigate to={to} replace />;

const CountdownNotFound = ({ total, to }: { total: number; to: string }) => {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(total);

  useEffect(() => {
    if (seconds <= 0) {
      navigate(to, { replace: true });
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, navigate, to]);

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <h1>404</h1>
      <p>Перенаправление через {seconds} с…</p>
      <Button onClick={() => navigate(to, { replace: true })}>На главную сейчас</Button>
    </div>
  );
};

type NotFoundProps = {
  seconds?: number;
  to?: string;
};
/**
 * Страница 404 с автоматическим возвратом.
 *
 * Поведение зависит от `seconds`:
 * - `undefined` — мгновенный редирект (без показа счётчика);
 * - `≤ 2` — мгновенный редирект (чтобы не мелькал короткий счётчик);
 * - `> 2` — показывает отсчёт и переходит по его окончании.
 *
 * @example
 * // мгновенный возврат на главную
 * <NotFound />
 *
 * @example
 * // 404 со счётчиком 5 секунд
 * <NotFound seconds={5} to="/" />
 */
export const NotFound = ({ seconds: total, to = '/' }: NotFoundProps) => {
  if (typeof total !== 'number' || total <= 2) return <ImmediateRedirect to={to} />;
  return <CountdownNotFound total={total} to={to} />;
};
