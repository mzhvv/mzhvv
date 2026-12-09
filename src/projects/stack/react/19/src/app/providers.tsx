import { Provider } from 'react-redux';
import { SessionProvider } from '@entities/session';
import { store } from './store';

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <Provider store={store}>
      <SessionProvider>{children}</SessionProvider>
    </Provider>
  );
};
