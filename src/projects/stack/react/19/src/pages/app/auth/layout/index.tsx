import { Link, Outlet } from 'react-router';
import { Button } from '@workspace/shadcn-ui-radix/components/button';

// import { AuthScreen } from './ui/auth-screen';

const authNav = [{ path: 'quick-login' }, { path: 'login' }, { path: 'signup' }];

export default function AuhtLayout() {
  return (
    <div className="flex flex-row">
      {/* <AuthScreen /> */}
      <div className="w-[400px]">asd</div>
      <div className="flex w-[400px] flex-col">
        <nav>
          <ul className="flex flex-row rounded-lg border bg-sidebar p-1">
            {authNav.map((link) => (
              <Button asChild>
                <li key={link.path}>
                  <Link to={link.path}>{link.path}</Link>
                </li>
              </Button>
            ))}
          </ul>
        </nav>
        <div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
