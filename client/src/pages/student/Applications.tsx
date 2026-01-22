import { useEffect, useState } from 'react';
import apiService from '../../services/apiService';
import { CheckCircle, Clock, XCircle, Inbox, Download } from 'lucide-react';

interface StudentApplication {
  id: string;
  internshipTitle: string;
  service: string;
  status: string;
  appliedDate: string;
  internship?: {
    title: string;
    hospital?: {
      name: string;
      service?: {
        name: string;
      };
    };
  };
  createdAt?: string;
}

export default function StudentApplications() {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');

  const handleExportApplications = async () => {
    try {
      setIsExporting(true);
      console.log("Starting export...");
      
      const response = await apiService.exportStudentApplicationsPDF();
      console.log("Export response:", response);
      console.log("Response data type:", typeof response.data);
      console.log("Response data:", response.data);
      
      // Avec responseType: 'blob', Axios peut mettre le Blob soit dans response.data soit directement dans response
      const blobData = response.data || response;
      console.log("Final blob data:", blobData);
      
      // Vérifier si on a bien un Blob
      if (blobData instanceof Blob) {
        console.log("Creating blob URL...");
        const url = window.URL.createObjectURL(blobData);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'student_applications.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        console.log("Export completed successfully");
      } else {
        console.error("No blob data found in response:", response);
        setError("Export failed: Invalid response format");
      }
    } catch (err) {
      console.error("Export error:", err);
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await apiService.getStudentApplications();
      console.log("API Response:", response);
      
      // Vérifier si la réponse contient une propriété data
      let applicationsData: StudentApplication[] = [];
      if (response && typeof response === 'object' && 'data' in response) {
        applicationsData = response.data as StudentApplication[];
      } else if (Array.isArray(response)) {
        applicationsData = response as StudentApplication[];
      }
      
      console.log("Applications data:", applicationsData);
      setApplications(applicationsData || []);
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
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Mes Candidatures</h1>
          <p className="text-gray-600 mt-2">Suivi de vos candidatures aux stages</p>
        </div>
        <button
          onClick={handleExportApplications}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition duration-200"
        >
          <Download className="w-4 h-4" />
          {isExporting ? 'Exportation...' : 'Exporter PDF'}
        </button>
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
          {Array.isArray(applications) && applications.map((app: StudentApplication) => (
            <div key={app.id} className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800">{app.internship?.title || app.internshipTitle || 'Stage'}</h3>
                  <p className="text-gray-600 mt-1">Hôpital: {app.internship?.hospital?.name || 'N/A'}</p>
                  <p className="text-gray-600">Service: {app.internship?.hospital?.service?.name || app.service || 'N/A'}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Postulé le: {app.createdAt ? new Date(app.createdAt).toLocaleDateString('fr-FR') : new Date(app.appliedDate).toLocaleDateString('fr-FR')}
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
