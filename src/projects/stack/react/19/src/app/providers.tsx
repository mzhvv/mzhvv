import { Provider } from 'react-redux';
import { SessionBootstrap } from './session-bootstrap';
import { store } from './store';

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <Provider store={store}>
      <SessionBootstrap>{children}</SessionBootstrap>
    </Provider>
  );
};
