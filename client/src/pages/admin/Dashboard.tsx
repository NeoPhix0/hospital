import { useEffect, useState } from 'react';
import { Loader2, Users, BarChart3, PieChart, Building2, Stethoscope } from 'lucide-react';
import apiService from '../../services/apiService';
import { 
  BarChart, 
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Bar,
  ResponsiveContainer
} from 'recharts';

interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalDoctors: number;
  totalHospitals: number;
  totalInternships: number;
  totalApplications: number;
  internships: number;
  applications: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

// interface MonthlyData {
//   month: string;
//   users: number;
//   internships: number;
//   applications: number;
// }

interface AdminDashboardData {
  stats: AdminStats;
  recentUsers: RecentUser[];
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const shortTick = (value: unknown) => {
    const s = String(value ?? '');
    return s.length > 12 ? `${s.slice(0, 12)}…` : s;
  };

  // Données optimisées pour les graphiques
  const pieData = dashboard ? [
    { name: "Étudiants", value: dashboard.stats?.totalStudents || 0, color: "#10b981" },
    { name: "Médecins", value: dashboard.stats?.totalDoctors || 0, color: "#8b5cf6" },
    { name: "Établissements", value: dashboard.stats?.totalHospitals || 0, color: "#f97316" },
    { name: "Admins", value: (dashboard.stats?.totalUsers || 0) - (dashboard.stats?.totalStudents || 0) - (dashboard.stats?.totalDoctors || 0) - (dashboard.stats?.totalHospitals || 0), color: "#ef4444" }
  ] : [];

  const barData = dashboard ? [
    { name: "Stages publiés", value: dashboard.stats?.totalInternships || 0, color: "#6366f1" },
    { name: "Candidatures reçues", value: dashboard.stats?.totalApplications || 0, color: "#06b6d4" }
  ] : [];

  useEffect(() => {
    fetchDashboard();
    
    // Rafraîchissement automatique toutes les 30 secondes
    const interval = setInterval(() => {
      fetchDashboard();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data =
        (await apiService.getAdminDashboard()) as unknown as AdminDashboardData;
      setDashboard(data);
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[100svh]">
        <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 rounded-lg">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-6 bg-gray-50 rounded-lg">
        <p className="text-gray-600">No dashboard data available</p>
      </div>
    );
  }

  return (
    <div className="p-1 sm:p-3 space-y-2 sm:space-y-3 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-red-700 text-white p-2 sm:p-3 rounded-lg">
        <h1 className="text-base sm:text-lg font-bold">Administration Centrale</h1>
        <p className="text-xs text-red-100">Gestion globale du système</p>
      </div>

      {/* Stats Cards - Compact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-1 sm:gap-2">
        {/* Total Users */}
        <div className="bg-blue-50 p-1 sm:p-2 rounded-lg border border-blue-200 flex items-center gap-1 sm:gap-2">
          <div className="bg-blue-500 p-2 rounded-lg">
            <Users className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-gray-600 leading-tight truncate">Total</p>
            <p className="text-base sm:text-lg font-bold text-blue-600 leading-tight">{dashboard.stats?.totalUsers || 0}</p>
          </div>
        </div>

        {/* Total Students */}
        <div className="bg-green-50 p-1 sm:p-2 rounded-lg border border-green-200 flex items-center gap-1 sm:gap-2">
          <div className="bg-green-500 p-2 rounded-lg">
            <Users className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-gray-600 leading-tight truncate">Étudiants</p>
            <p className="text-base sm:text-lg font-bold text-green-600 leading-tight">{dashboard.stats?.totalStudents || 0}</p>
          </div>
        </div>

        {/* Total Doctors */}
        <div className="bg-purple-50 p-1 sm:p-2 rounded-lg border border-purple-200 flex items-center gap-1 sm:gap-2">
          <div className="bg-purple-500 p-2 rounded-lg">
            <Stethoscope className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-gray-600 leading-tight truncate">Médecins</p>
            <p className="text-base sm:text-lg font-bold text-purple-600 leading-tight">{dashboard.stats?.totalDoctors || 0}</p>
          </div>
        </div>

        {/* Total Hospitals */}
        <div className="bg-orange-50 p-1 sm:p-2 rounded-lg border border-orange-200 flex items-center gap-1 sm:gap-2">
          <div className="bg-orange-500 p-2 rounded-lg">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-gray-600 leading-tight truncate">Étab.</p>
            <p className="text-base sm:text-lg font-bold text-orange-600 leading-tight">{dashboard.stats?.totalHospitals || 0}</p>
          </div>
        </div>

        {/* Total Internships */}
        <div className="bg-indigo-50 p-1 sm:p-2 rounded-lg border border-indigo-200 flex items-center gap-1 sm:gap-2">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-gray-600 leading-tight truncate">Stages</p>
            <p className="text-base sm:text-lg font-bold text-indigo-600 leading-tight">{dashboard.stats?.totalInternships || 0}</p>
          </div>
        </div>

        {/* Total Applications */}
        <div className="bg-cyan-50 p-1 sm:p-2 rounded-lg border border-cyan-200 flex items-center gap-1 sm:gap-2">
          <div className="bg-cyan-500 p-2 rounded-lg">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-gray-600 leading-tight truncate">Candid.</p>
            <p className="text-base sm:text-lg font-bold text-cyan-600 leading-tight">{dashboard.stats?.totalApplications || 0}</p>
          </div>
        </div>
      </div>

      {/* Charts Section - Compact */}
      <div className="space-y-2">
        {/* User Distribution Pie Chart */}
        <div className="bg-white rounded-lg border border-gray-200 p-1 sm:p-2">
          <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <PieChart className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
            <span className="text-xs">Répartition des Utilisateurs</span>
          </h3>
          <div className="w-full h-32 sm:h-48 lg:h-56 overflow-hidden min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius="70%"
                  innerRadius="40%"
                  animationBegin={0}
                  animationDuration={800}
                  label={({ percent }) => (
                    <tspan fontSize="9" fill="#374151">
                      {`${((percent || 0) * 100).toFixed(0)}%`}
                    </tspan>
                  )}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number | undefined) => [`${value || 0} utilisateurs`, 'Total']}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '11px' }}
                  iconSize={10}
                  verticalAlign="bottom"
                  height={36}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Internships vs Applications Bar Chart */}
        <div className="bg-white rounded-lg border border-gray-200 p-1 sm:p-2 mt-2 sm:mt-4">
          <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            <span className="text-xs">Stages vs Candidatures</span>
          </h3>
          <div className="w-full h-32 sm:h-48 lg:h-56 overflow-hidden min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  tickFormatter={shortTick}
                  angle={-20}
                  textAnchor="end"
                  height={55}
                  className="hidden sm:block"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 8 }}
                  tickFormatter={shortTick}
                  angle={0}
                  textAnchor="middle"
                  height={40}
                  className="block sm:hidden"
                />
                <YAxis />
                <Tooltip 
                  formatter={(value: number | undefined, name: string | undefined) => [`${value || 0}`, name === 'value' ? 'Total' : (name || '')]}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Bar dataKey="value" fill="#8884d8" animationBegin={0} animationDuration={800} label={{ position: 'top', fontSize: 11 }}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Users - Compact */}
        <div className="bg-white rounded-lg border border-gray-200 p-1 sm:p-2">
          <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Users className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
            <span className="text-xs">Utilisateurs Récents</span>
          </h3>
          {dashboard.recentUsers && dashboard.recentUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 px-2 font-semibold text-gray-700">Nom</th>
                    <th className="text-left py-2 px-2 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-2 px-2 font-semibold text-gray-700">Rôle</th>
                    <th className="text-left py-2 px-2 font-semibold text-gray-700 hidden sm:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recentUsers.slice(0, 3).map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 px-2 text-gray-800 font-medium">{user.name}</td>
                      <td className="py-2 px-2 text-gray-800">{user.email}</td>
                      <td className="py-2 px-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          user.role === "STUDENT" ? "bg-blue-100 text-blue-800" :
                          user.role === "DOCTOR" ? "bg-purple-100 text-purple-800" :
                          user.role === "HOSPITAL" ? "bg-orange-100 text-orange-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-gray-600 text-xs hidden sm:table-cell">
                        {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4 text-xs">Pas d'utilisateurs récents</p>
          )}
        </div>
      </div>
    </div>
  );
}
