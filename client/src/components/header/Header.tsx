import type { UserRole } from "../../types/userRole";
import { Bell } from 'lucide-react';
import { Link } from "react-router-dom";

type Props = {
  role: UserRole;
  isSidebarOpen: boolean;
  onMenuClick: () => void;
};

export default function Header({ role, isSidebarOpen, onMenuClick }: Props) {
  const titleByRole: Record<UserRole, string> = {
    ADMIN: "Tableau de bord Admin",
    HOSPITAL: "Tableau de bord Établissement",
    DOCTOR: "Tableau de bord Médecin",
    STUDENT: "Tableau de bord Étudiant",
  };

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 md:left-64 h-16
        flex items-center justify-between px-4
        shadow z-40
        bg-white text-black
        ${isSidebarOpen ? "z-30 bg-white/0" : "z-40"}
      `}
    >
      {/* Burger mobile */}
      <button onClick={onMenuClick} className="md:hidden text-2xl">
        ☰
      </button>

      {/* Titre */}
      <h1 className="text-base md:text-lg font-semibold truncate">
        {titleByRole[role]}
      </h1>

      {/* Notifications */}
      <Link to="notifications" className="relative p-2 rounded-full hover:bg-gray-100 transition">
        <Bell className="w-5 h-5 text-gray-700" />
        {/* Badge */}
        <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] bg-red-500 text-white rounded-full flex items-center justify-center">
          3
        </span>
      </Link>
    </header>
  );
}
