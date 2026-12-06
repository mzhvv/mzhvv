import { Outlet } from 'react-router';
import { SidebarInset, SidebarProvider } from '@workspace/shadcn-ui-radix/components/sidebar';
import { TooltipProvider } from '@workspace/shadcn-ui-radix/components/tooltip';
import { MainSidebar } from '@widgets/main-layout/ui/layout';

export default function MainLayout() {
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
}
