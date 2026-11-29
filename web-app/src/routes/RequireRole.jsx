import { Outlet } from 'react-router-dom';

// Route boundary for the Hospital Administration Dashboard.
// Preserves direct refreshes on /hospital/* routes in frontend demo mode;
// ready to enforce backend token/role verification when connected.
export default function RequireRole({ role }) {
  void role;
  return <Outlet />;
}
