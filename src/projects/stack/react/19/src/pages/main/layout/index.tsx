import { Outlet } from 'react-router';
import { SidebarInset, SidebarProvider } from '@workspace/shadcn-ui-radix/components/sidebar';
import { TooltipProvider } from '@workspace/shadcn-ui-radix/components/tooltip';
import { MainSidebar } from '@/pages/main/layout/ui/sidebar';

export const MainLayout = () => {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <MainSidebar />
        <SidebarInset>
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
};
