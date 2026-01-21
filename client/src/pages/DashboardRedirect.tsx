import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Route based on user role
  const dashboardRoutes: { [key: string]: string } = {
    STUDENT: '/student/dashboard',
    DOCTOR: '/doctor/dashboard',
    HOSPITAL: '/hospital/dashboard',
    ADMIN: '/admin/dashboard',
  };

  const route = dashboardRoutes[user.role] || '/login';
  return <Navigate to={route} replace />;
}
