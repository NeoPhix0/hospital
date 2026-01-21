import { useEffect, useState } from 'react';
import apiService from '../../services/apiService';
import { CheckCircle, Clock, XCircle, Inbox } from 'lucide-react';

interface StudentApplication {
  id: string;
  internshipTitle: string;
  service: string;
  status: string;
  appliedDate: string;
}

export default function StudentApplications() {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = (await apiService.getStudentApplications()) as unknown as StudentApplication[];
      setApplications(data || []);
    } catch (err: Error | unknown) {
      setError((err as Error).message || 'Failed to load applications');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return <CheckCircle className="w-5 h-5" />;
      case 'REJECTED':
        return <XCircle className="w-5 h-5" />;
      case 'PENDING':
        return <Clock className="w-5 h-5" />;
      default:
        return <Inbox className="w-5 h-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Mes Candidatures</h1>
        <p className="text-gray-600 mt-2">Suivi de vos candidatures aux stages</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {applications.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Inbox className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Vous n'avez pas encore postulé à un stage</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app: StudentApplication) => (
            <div key={app.id} className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800">{app.internshipTitle || 'Stage'}</h3>
                  <p className="text-gray-600 mt-1">Hôpital: {app.hospitalName || 'N/A'}</p>
                  <p className="text-gray-600">Service: {app.serviceName || 'N/A'}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Postulé le: {new Date(app.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium ${getStatusColor(app.status)}`}>
                  {getStatusIcon(app.status)}
                  {app.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
