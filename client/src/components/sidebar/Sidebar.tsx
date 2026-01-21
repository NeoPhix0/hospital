import { NavLink } from "react-router-dom";
import { sidebarConfig } from "./sidebar.config";
import type { UserRole } from "../../types/userRole";
import { LogOut } from "lucide-react";
import logo from "../../assets/logo.svg";
import { useAuth } from "../../contexts/AuthContext";

interface SidebarProps {
  role: UserRole;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const links = sidebarConfig[role];
  const { logout } = useAuth();

  return (
    <>
      {/* Overlay (Mobile uniquement) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
            fixed top-0 left-0 z-50
            h-screen w-64 bg-slate-900 text-white flex flex-col
            transform transition-transform duration-300
            ${isOpen ? "translate-x-0" : "-translate-x-full"} 
            md:translate-x-0
          `}
      >
        {/* Logo */}
        <img src={logo} alt="Logo" className="h-14 mt-6" />

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg transition
                ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-3">
          <button
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
            className="
             w-full flex items-center justify-center gap-2
             px-4 py-2 rounded-lg
             bg-red-600 text-white hover:bg-red-500
             text-sm 
            "
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-slate-700 text-sm text-slate-400">
          &copy; 2024 Hospital IMS. Tous droits réservés.
        </div>
      </aside>
    </>
  );
}
