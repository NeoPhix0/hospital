import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import apiService from "../../services/apiService";

interface HospitalStats {
  totalServices: number;
  activeInternships: number;
  totalApplications: number;
  acceptedApplications: number;
}

interface RecentInternship {
  id: string;
  title: string;
  service: string;
  startDate: string;
  endDate: string;
  applications: number;
}

interface HospitalDashboardData {
  hospitalName: string;
  address: string;
  stats: HospitalStats;
  recentInternships: RecentInternship[];
}

export default function HospitalDashboard() {
  const [dashboard, setDashboard] = useState<HospitalDashboardData | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data =
        (await apiService.getHospitalDashboard()) as unknown as HospitalDashboardData;
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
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
      <div className="bg-gradient-to-r from-purple-500 to-purple-700 text-white p-6 rounded-lg">
        <h1 className="text-3xl font-bold">{dashboard.hospitalName}</h1>
        <p className="text-purple-100">{dashboard.address}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Services */}
        <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
          <p className="text-gray-600 text-sm font-medium">Services</p>
          <p className="text-4xl font-bold text-purple-600 mt-2">
            {dashboard.stats?.totalServices || 0}
          </p>
        </div>

        {/* Active Internships */}
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <p className="text-gray-600 text-sm font-medium">Stages Actifs</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {dashboard.stats?.activeInternships || 0}
          </p>
        </div>

        {/* Total Applications */}
        <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
          <p className="text-gray-600 text-sm font-medium">Candidatures</p>
          <p className="text-4xl font-bold text-orange-600 mt-2">
            {dashboard.stats?.totalApplications || 0}
          </p>
        </div>

        {/* Accepted */}
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <p className="text-gray-600 text-sm font-medium">Acceptées</p>
          <p className="text-4xl font-bold text-green-600 mt-2">
            {dashboard.stats?.acceptedApplications || 0}
          </p>
        </div>
      </div>

      {/* Recent Internships */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Stages Récents</h2>
        {dashboard.recentInternships &&
        dashboard.recentInternships.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Titre
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Service
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Période
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Candidatures
                  </th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentInternships.map((internship) => (
                  <tr
                    key={internship.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-gray-800 font-medium">
                      {internship.title}
                    </td>
                    <td className="py-3 px-4 text-gray-800">
                      {internship.service}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(internship.startDate).toLocaleDateString()} -{" "}
                      {new Date(internship.endDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                        {internship.applications}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            Pas de stages récents
          </p>
        )}
      </div>
    </div>
  );
}
