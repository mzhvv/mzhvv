import { Provider as ReduxProvider } from 'react-redux';
import { SessionProvider } from '@entities/session';
import { store } from './store';

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReduxProvider store={store}>
      <SessionProvider>{children}</SessionProvider>
    </ReduxProvider>
  );
};
