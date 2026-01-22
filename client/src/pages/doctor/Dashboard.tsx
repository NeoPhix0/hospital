import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import apiService from '../../services/apiService';

interface ApplicationStats {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
}

interface RecentApplication {
  id: string;
  studentName: string;
  service: string;
  internshipTitle: string;
  status: string;
  appliedDate: string;
}

interface DoctorDashboard {
  doctorName: string;
  service: string;
  applicationStats: ApplicationStats;
  recentApplications: RecentApplication[];
}

export default function DoctorDashboard() {
  const [dashboard, setDashboard] = useState<DoctorDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getDoctorDashboard()) as unknown as DoctorDashboard;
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
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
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
      <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white p-6 rounded-lg">
        <h1 className="text-3xl font-bold">{dashboard.doctorName}</h1>
        <p className="text-blue-100">Service: {dashboard.service}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Applications */}
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <p className="text-gray-600 text-sm font-medium">Candidatures Totales</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {dashboard.applicationStats?.total || 0}
          </p>
        </div>

        {/* Pending */}
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <p className="text-gray-600 text-sm font-medium">En Attente</p>
          <p className="text-4xl font-bold text-yellow-600 mt-2">
            {dashboard.applicationStats?.pending || 0}
          </p>
        </div>

        {/* Accepted */}
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <p className="text-gray-600 text-sm font-medium">Acceptées</p>
          <p className="text-4xl font-bold text-green-600 mt-2">
            {dashboard.applicationStats?.accepted || 0}
          </p>
        </div>

        {/* Rejected */}
        <div className="bg-red-50 p-6 rounded-lg border border-red-200">
          <p className="text-gray-600 text-sm font-medium">Rejetées</p>
          <p className="text-4xl font-bold text-red-600 mt-2">
            {dashboard.applicationStats?.rejected || 0}
          </p>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Candidatures Récentes</h2>
        {dashboard.recentApplications && dashboard.recentApplications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Étudiant</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Stage</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Statut</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentApplications.map((app) => (
                  <tr key={app.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-800">{app.studentName}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="text-gray-800 font-medium">{app.internshipTitle}</p>
                        <p className="text-sm text-gray-500">{app.service}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          app.status === 'ACCEPTED'
                            ? 'bg-green-100 text-green-800'
                            : app.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-sm">
                      {new Date(app.appliedDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">Pas de candidatures récentes</p>
        )}
      </div>
    </div>
  );
}
