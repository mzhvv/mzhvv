import { cn } from '@workspace/shadcn-ui-radix/lib/utils';

type SidebarTag = Extract<React.ElementType, 'div' | 'header' | 'aside'>;
type SidebarProps<T extends SidebarTag> = {
  as?: T;
} & Omit<React.ComponentPropsWithoutRef<T>, 'as'>;

function Sidebar<T extends SidebarTag = 'div'>({
  as,
  className,
  children,
  ...props
}: SidebarProps<T>) {
  const Tag = (as ?? 'div') as React.ElementType;
  return (
    <Tag {...props} className={cn('border-r p-2', className)}>
      {children}
    </Tag>
  );
}
const SidebarContent = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return <div className={cn('p-2', className)}>{children}</div>;
};
const SidebarHeader = SidebarContent;
const SidebarFooter = SidebarContent;

export const MainSidebar = () => {
  return (
    <Sidebar as="header">
      <SidebarHeader>mzhvv</SidebarHeader>
      <SidebarContent>.</SidebarContent>
      <SidebarFooter>.</SidebarFooter>
    </Sidebar>
  );
};

export const Inset = ({ children }: { children: React.ReactNode }) => {
  return <div>{children}</div>;
};
