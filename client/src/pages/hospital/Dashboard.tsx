import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import apiService from "../../services/apiService";

interface HospitalDashboardData {
  hospitalName: string;
  address: string;
  totalServices: number;
  totalInternships: number;
  acceptedStudents: number;
  pendingApplications: number;
  rejectedApplications: number;
  totalApplications: number;
  recentInternships?: Array<{
    id: number;
    title: string;
    description: string;
    duration: string;
    slots: number;
    hospitalService?: {
      name: string;
    };
  }>;
}

export default function HospitalDashboard() {
  const [dashboard, setDashboard] = useState<HospitalDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getHospitalDashboard()) as unknown;
      console.log('Dashboard response:', data);
      
      // Vérifier que les données ont la structure attendue
      if (data && typeof data === 'object' && 'totalServices' in data) {
        setDashboard(data as HospitalDashboardData);
      } else {
        console.error('Invalid dashboard data structure:', data);
        setError('Invalid dashboard data structure');
      }
    } catch (err) {
      console.error('Fetch dashboard error:', err);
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
        <h1 className="text-3xl font-bold">{dashboard?.hospitalName || 'Tableau de Bord Hospitalier'}</h1>
        <p className="text-purple-100">{dashboard?.address || 'Gérez vos services et stages'}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Total Services */}
        <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
          <p className="text-gray-600 text-sm font-medium">Services</p>
          <p className="text-4xl font-bold text-purple-600 mt-2">
            {dashboard?.totalServices || 0}
          </p>
        </div>

        {/* Active Internships */}
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <p className="text-gray-600 text-sm font-medium">Stages Actifs</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {dashboard?.totalInternships || 0}
          </p>
        </div>

        {/* Pending Applications */}
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <p className="text-gray-600 text-sm font-medium">En Attente</p>
          <p className="text-4xl font-bold text-yellow-600 mt-2">
            {dashboard?.pendingApplications || 0}
          </p>
        </div>

        {/* Accepted Students */}
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <p className="text-gray-600 text-sm font-medium">Acceptés</p>
          <p className="text-4xl font-bold text-green-600 mt-2">
            {dashboard?.acceptedStudents || 0}
          </p>
        </div>

        {/* Rejected Applications */}
        <div className="bg-red-50 p-6 rounded-lg border border-red-200">
          <p className="text-gray-600 text-sm font-medium">Refusées</p>
          <p className="text-4xl font-bold text-red-600 mt-2">
            {dashboard?.rejectedApplications || 0}
          </p>
        </div>
      </div>

      {/* Recent Internships */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Stages Récents</h2>
        {dashboard?.recentInternships && dashboard.recentInternships.length > 0 ? (
          <div className="space-y-4">
            {dashboard.recentInternships.map((internship) => (
              <div key={internship.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{internship.title}</h3>
                    <p className="text-gray-600 text-sm mt-1">{internship.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm text-gray-500">
                        <span className="font-medium">Durée:</span> {internship.duration}
                      </span>
                      <span className="text-sm text-gray-500">
                        <span className="font-medium">Places:</span> {internship.slots}
                      </span>
                      {internship.hospitalService ? (
                        <span className="text-sm text-gray-500">
                          <span className="font-medium">Service:</span> {internship.hospitalService.name}
                        </span>
                      ) : (
                        <span className="text-sm text-yellow-600 bg-yellow-50 px-2 py-1 rounded">
                          <span className="font-medium">Service:</span> Non assigné
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-center py-8">
            <p>Aucun stage récent à afficher</p>
          </div>
        )}
      </div>
    </div>
  );
}
