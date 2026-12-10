import { Outlet } from 'react-router';

/** Common layout for all dashboard sections (/dashboard, /dashboard/users). */
export default function DashboardLayout() {
  return <Outlet />;
}
