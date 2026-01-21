import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/apiService';
import { BookOpen, FileText, CheckCircle, Clock } from 'lucide-react';

interface RecentEvaluation {
  score: number;
  doctorName: string;
  comments?: string;
}

interface StudentDashboard {
  applicationStats: {
    total: number;
    pending: number;
    accepted: number;
  };
  evaluationsReceived: {
    count: number;
    recent: RecentEvaluation[];
  };
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<StudentDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data = await apiService.getStudentDashboard();
      setDashboard(data as unknown as StudentDashboard);
    } catch (err: Error | unknown) {
      setError((err as Error).message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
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

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Bienvenue, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-2">Voici votre tableau de bord</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Candidatures Totales</p>
              <p className="text-3xl font-bold text-blue-600">
                {dashboard?.applicationStats?.total || 0}
              </p>
            </div>
            <BookOpen className="w-12 h-12 text-blue-300" />
          </div>
        </div>

        <div className="bg-yellow-50 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">En Attente</p>
              <p className="text-3xl font-bold text-yellow-600">
                {dashboard?.applicationStats?.pending || 0}
              </p>
            </div>
            <Clock className="w-12 h-12 text-yellow-300" />
          </div>
        </div>

        <div className="bg-green-50 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Acceptées</p>
              <p className="text-3xl font-bold text-green-600">
                {dashboard?.applicationStats?.accepted || 0}
              </p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-300" />
          </div>
        </div>

        <div className="bg-purple-50 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Évaluations</p>
              <p className="text-3xl font-bold text-purple-600">
                {dashboard?.evaluationsReceived?.count || 0}
              </p>
            </div>
            <FileText className="w-12 h-12 text-purple-300" />
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Candidatures Récentes</h2>
          </div>
          <div className="p-6">
            {dashboard?.recentApplications && dashboard.recentApplications.length > 0 ? (
              <div className="space-y-4">
                {dashboard.recentApplications.map((app: any, idx: number) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-800">{app.internshipTitle || 'Stage'}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Status:{' '}
                      <span
                        className={`font-medium ${
                          app.status === 'ACCEPTED'
                            ? 'text-green-600'
                            : app.status === 'REJECTED'
                            ? 'text-red-600'
                            : 'text-yellow-600'
                        }`}
                      >
                        {app.status}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">Aucune candidature récente</p>
            )}
          </div>
        </div>

        {/* Recent Evaluations */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Évaluations Récentes</h2>
          </div>
          <div className="p-6">
            {dashboard?.evaluationsReceived?.recent && dashboard.evaluationsReceived.recent.length > 0 ? (
              <div className="space-y-4">
                {dashboard.evaluationsReceived.recent.map((evaluation: RecentEvaluation, idx: number) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-800">Score: {evaluation.score}/100</p>
                      <span className="text-sm text-gray-600">{evaluation.doctorName || 'Dr.'}</span>
                    </div>
                    {evaluation.comments && (
                      <p className="text-sm text-gray-600 mt-2">{evaluation.comments}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">Aucune évaluation reçue</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
