import { useEffect, useState } from 'react';
import { Check, X, Loader2 } from 'lucide-react';
import apiService from '../../services/apiService';

interface StudentApplication {
  id: string;
  studentName: string;
  email: string;
  internshipTitle: string;
  service: string;
  appliedDate: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export default function DoctorApplications() {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getDoctorApplications()) as unknown as StudentApplication[];
      setApplications(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (applicationId: string) => {
    try {
      setActionLoading(applicationId);
      await apiService.acceptApplication(applicationId);
      setApplications(
        applications.map((app) =>
          app.id === applicationId ? { ...app, status: 'ACCEPTED' } : app
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to accept application');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (applicationId: string) => {
    try {
      setActionLoading(applicationId);
      await apiService.rejectApplication(applicationId);
      setApplications(
        applications.map((app) =>
          app.id === applicationId ? { ...app, status: 'REJECTED' } : app
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reject application');
    } finally {
      setActionLoading(null);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Candidatures des Étudiants</h1>
        <p className="text-gray-600 mt-2">Gérez et évaluez les candidatures en attente</p>
      </div>

      {/* Applications List */}
      {applications.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">{app.studentName}</h3>
                      <p className="text-sm text-gray-500">{app.email}</p>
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
                      {app.status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Stage</p>
                      <p className="text-sm font-medium text-gray-800">{app.internshipTitle}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Service</p>
                      <p className="text-sm font-medium text-gray-800">{app.service}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 uppercase">Date de Candidature</p>
                      <p className="text-sm text-gray-700">
                        {new Date(app.appliedDate).toLocaleDateString('fr-FR')}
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
          <p className="text-gray-500">Aucune candidature à traiter</p>
        </div>
      )}
    </div>
  );
}
