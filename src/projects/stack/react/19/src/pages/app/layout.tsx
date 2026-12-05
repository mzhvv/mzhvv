import { Outlet } from 'react-router';
import { AppSidebar } from '@workspace/shadcn-ui-radix/blocks/sidebar/app-sidebar.tsx';
import { SidebarInset, SidebarProvider } from '@workspace/shadcn-ui-radix/components/sidebar';
import { TooltipProvider } from '@workspace/shadcn-ui-radix/components/tooltip';

export default function MainLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
