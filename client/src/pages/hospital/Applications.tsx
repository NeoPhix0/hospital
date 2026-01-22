import { useEffect, useState } from 'react';
import { Loader2, Check, X, RefreshCw } from 'lucide-react';
import apiService from '../../services/apiService';

interface StudentApplication {
  id: string;
  student: {
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  internship: {
    title: string;
    hospitalService?: {
      name: string;
    };
  };
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
}

export default function HospitalApplications() {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
    
    // Rafraîchir toutes les 30 secondes pour voir les nouvelles candidatures
    const interval = setInterval(fetchApplications, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = (await apiService.getHospitalApplications()) as unknown as {data: StudentApplication[], total: number, page: number, limit: number, totalPages: number};
      console.log('Applications response:', response);
      console.log('Applications data length:', response.data?.length);
      console.log('Applications statuses:', response.data?.map(app => ({ id: app.id, status: app.status })));
      setApplications(response.data || []);
    } catch (err) {
      console.error('Fetch applications error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (applicationId: string) => {
    try {
      setActionLoading(applicationId);
      await apiService.acceptHospitalApplication(Number(applicationId));
      // Rafraîchir les applications pour voir le statut mis à jour
      await fetchApplications();
    } catch (error) {
      console.error('Error accepting application:', error);
    } finally {
      setActionLoading('');
    }
  };

  const handleReject = async (applicationId: string) => {
    try {
      setActionLoading(applicationId);
      await apiService.rejectHospitalApplication(Number(applicationId));
      // Rafraîchir les applications pour voir le statut mis à jour
      await fetchApplications();
    } catch (error) {
      console.error('Error rejecting application:', error);
    } finally {
      setActionLoading('');
    }
  };

  const filteredApplications =
    filterStatus === 'ALL' ? applications : applications.filter((app) => app.status === filterStatus);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Candidatures des Étudiants</h1>
          <p className="text-gray-600 mt-2">Examinez et gérez les candidatures reçues</p>
        </div>
        <button
          onClick={fetchApplications}
          className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Rafraîchir
        </button>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg transition ${
              filterStatus === status
                ? 'bg-purple-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {status === 'ALL'
              ? 'Toutes'
              : status === 'PENDING'
                ? 'En Attente'
                : status === 'ACCEPTED'
                  ? 'Acceptées'
                  : 'Rejetées'}
          </button>
        ))}
      </div>

      {/* Applications List */}
      {filteredApplications.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredApplications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {app.student?.user?.firstName} {app.student?.user?.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">{app.student?.user?.email}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        app.status === 'ACCEPTED'
                          ? 'bg-green-100 text-green-800'
                          : app.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {app.status === 'ACCEPTED'
                        ? 'Acceptée'
                        : app.status === 'REJECTED'
                          ? 'Rejetée'
                          : 'En Attente'}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Stage</p>
                      <p className="text-sm font-medium text-gray-800">{app.internship?.title}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Service</p>
                      <p className="text-sm font-medium text-gray-800">{app.internship?.hospitalService?.name}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 uppercase">Date de Candidature</p>
                      <p className="text-sm text-gray-700">
                        {new Date(app.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {app.status === 'PENDING' && (
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleAccept(app.id)}
                      disabled={actionLoading === app.id}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition disabled:opacity-50"
                    >
                      {actionLoading === app.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      Accepter
                    </button>
                    <button
                      onClick={() => handleReject(app.id)}
                      disabled={actionLoading === app.id}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition disabled:opacity-50"
                    >
                      {actionLoading === app.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <X className="w-4 h-4" />
                      )}
                      Rejeter
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Aucune candidature à afficher</p>
        </div>
      )}
    </div>
  );
}
