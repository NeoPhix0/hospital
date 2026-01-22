import { useAuth } from '../contexts/AuthContext';
import AppLayout from '../layouts/AppLayout';

interface Props {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: Props) {
  const { user } = useAuth();
  
  if (!user) {
    return <div>Loading...</div>;
  }

  return <AppLayout role={user.role}>{children}</AppLayout>;
}
