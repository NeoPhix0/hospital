import { useEffect, useState } from 'react';
import { Loader2, Users, Building2, Stethoscope, BarChart3 } from 'lucide-react';
import apiService from '../../services/apiService';

interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalDoctors: number;
  totalHospitals: number;
  totalInternships: number;
  totalApplications: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface AdminDashboardData {
  stats: AdminStats;
  recentUsers: RecentUser[];
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getAdminDashboard()) as unknown as AdminDashboardData;
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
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
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-red-700 text-white p-6 rounded-lg">
        <h1 className="text-3xl font-bold">Administration Centrale</h1>
        <p className="text-red-100">Gestion globale du système</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Users */}
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 flex items-center gap-4">
          <div className="bg-blue-500 p-3 rounded-lg">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">Total Utilisateurs</p>
            <p className="text-3xl font-bold text-blue-600">{dashboard.stats?.totalUsers || 0}</p>
          </div>
        </div>

        {/* Total Students */}
        <div className="bg-green-50 p-6 rounded-lg border border-green-200 flex items-center gap-4">
          <div className="bg-green-500 p-3 rounded-lg">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">Étudiants</p>
            <p className="text-3xl font-bold text-green-600">{dashboard.stats?.totalStudents || 0}</p>
          </div>
        </div>

        {/* Total Doctors */}
        <div className="bg-purple-50 p-6 rounded-lg border border-purple-200 flex items-center gap-4">
          <div className="bg-purple-500 p-3 rounded-lg">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">Médecins</p>
            <p className="text-3xl font-bold text-purple-600">{dashboard.stats?.totalDoctors || 0}</p>
          </div>
        </div>

        {/* Total Hospitals */}
        <div className="bg-orange-50 p-6 rounded-lg border border-orange-200 flex items-center gap-4">
          <div className="bg-orange-500 p-3 rounded-lg">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">Établissements</p>
            <p className="text-3xl font-bold text-orange-600">{dashboard.stats?.totalHospitals || 0}</p>
          </div>
        </div>

        {/* Total Internships */}
        <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-200 flex items-center gap-4">
          <div className="bg-indigo-500 p-3 rounded-lg">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">Stages</p>
            <p className="text-3xl font-bold text-indigo-600">{dashboard.stats?.totalInternships || 0}</p>
          </div>
        </div>

        {/* Total Applications */}
        <div className="bg-cyan-50 p-6 rounded-lg border border-cyan-200 flex items-center gap-4">
          <div className="bg-cyan-500 p-3 rounded-lg">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">Candidatures</p>
            <p className="text-3xl font-bold text-cyan-600">{dashboard.stats?.totalApplications || 0}</p>
          </div>
        </div>
      </div>

      {/* Recent Users */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Utilisateurs Récents</h2>
        {dashboard.recentUsers && dashboard.recentUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Nom</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Rôle</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date de Création</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentUsers.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-800 font-medium">{user.name}</td>
                    <td className="py-3 px-4 text-gray-800">{user.email}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user.role === 'STUDENT'
                            ? 'bg-blue-100 text-blue-800'
                            : user.role === 'DOCTOR'
                              ? 'bg-purple-100 text-purple-800'
                              : user.role === 'HOSPITAL'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-sm">
                      {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">Pas d'utilisateurs récents</p>
        )}
      </div>
    </div>
  );
}
