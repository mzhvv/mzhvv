import { Outlet } from 'react-router';
import { Inset, MainSidebar } from '@workspace/shadcn-ui-radix/blocks/sidebar-b';

export default function MainLayout() {
  return (
    <div className="flex">
      <MainSidebar />
      <Inset>
        <Outlet />
      </Inset>
    </div>
  );
}
