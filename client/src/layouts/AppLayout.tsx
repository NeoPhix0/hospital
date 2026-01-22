import { useEffect, useState, type ReactNode } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar";
import Header from "../components/header/Header";
import type { UserRole } from "../types/userRole";
import { useAuth } from "../contexts/AuthContext";

type Props = {
  role: UserRole;
  children?: ReactNode;
};

export default function AppLayout({ role, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    if (sidebarOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-x-hidden">

      {/* Sidebar */}
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        logout={logout}
      />

      {/* Main content */}
      <div className="flex flex-col flex-1 ml-0 md:ml-64">

        {/* Header */}
        <Header
          role={role}
          isSidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-6 pt-20 md:pt-20 bg-gray-100 min-w-0">
          {children || <Outlet />}
        </main>

      </div>
    </div>
  );
}
