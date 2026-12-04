import { Link, Outlet } from 'react-router';
import { Avatar } from '@workspace/shadcn-ui-radix/components/avatar';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from '@workspace/shadcn-ui-radix/components/sidebar';

// import { AppHeader } from '@widgets/app-header/ui/app-header';

const Header = () => {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader />
        <SidebarContent>
          <SidebarGroup />
          <SidebarGroup />
        </SidebarContent>
        <SidebarFooter />
      </Sidebar>
    </SidebarProvider>
  );
};

// const Sidebar = () => {
//   return (
//     <header className="flex shrink-0 flex-col justify-between border-r p-2">
//       {/* header */}
//       <div>
//         <Button asChild variant="default" size="icon-lg">
//           <Link to="/">mzhvv</Link>
//         </Button>
//       </div>
//       {/* content */}
//       <div className="flex-1">2</div>
//       {/* footer */}
//       <div>
//         <Avatar />
//       </div>
//     </header>
//   );
// };

const Inset = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
);

export default function MainLayout() {
  return (
    <div className="flex min-h-svh flex-row">
      <Header />
      <Inset>
        <Outlet />
      </Inset>
    </div>
  );
}
