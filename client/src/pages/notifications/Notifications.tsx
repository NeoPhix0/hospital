import { Bell, CheckCircle, Info, AlertTriangle } from "lucide-react";
import type { UserRole } from "../../types/userRole";

type Notification = {
  id: number;
  title: string;
  message: string;
  role: UserRole;
  type: "info" | "success" | "warning";
  read: boolean;
  date: string;
};

const notifications: Notification[] = [
  {
    id: 1,
    title: "Nouvelle candidature",
    message: "Un étudiant a postulé à votre offre de stage.",
    role: "HOSPITAL",
    type: "info",
    read: false,
    date: "Il y a 2h",
  },
  {
    id: 2,
    title: "Candidature acceptée",
    message: "Votre candidature a été acceptée.",
    role: "STUDENT",
    type: "success",
    read: false,
    date: "Hier",
  },
  {
    id: 3,
    title: "Profil incomplet",
    message: "Veuillez compléter votre profil étudiant.",
    role: "STUDENT",
    type: "warning",
    read: true,
    date: "Il y a 3 jours",
  },
];

const iconByType = {
  info: <Info className="text-blue-500 w-5 h-5" />,
  success: <CheckCircle className="text-green-500 w-5 h-5" />,
  warning: <AlertTriangle className="text-orange-500 w-5 h-5" />,
};

type Props = {
  role: UserRole;
};

export default function Notifications({ role }: Props) {
  const filtered = notifications.filter((n) => n.role === role);

  return (
    <div className="space-y-6">
      {/* Titre */}
      <div className="flex items-center gap-3">
        <Bell className="w-6 h-6" />
        <h2 className="text-2xl font-bold">Notifications</h2>
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="text-gray-500 text-center py-10">
          Aucune notification 📭
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`
                p-4 rounded-xl border shadow-sm
                flex gap-4 items-start
                ${n.read ? "bg-white" : "bg-blue-50 border-blue-200"}
              `}
            >
              {/* Icône */}
              <div className="mt-1">{iconByType[n.type]}</div>

              {/* Contenu */}
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">{n.title}</h3>
                  <span className="text-xs text-gray-400">{n.date}</span>
                </div>

                <p className="text-sm text-gray-600 mt-1">
                  {n.message}
                </p>

                {!n.read && (
                  <span className="inline-block mt-2 text-xs text-blue-600 font-medium">
                    Non lu
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
