import { useEffect, useState } from 'react';
import apiService from '../../services/apiService';
import { Star, Inbox } from 'lucide-react';

interface StudentEvaluation {
  id: string;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  service: string;
  score: number;
  comments: string;
  createdAt: string;
}

export default function StudentEvaluations() {
  const [evaluations, setEvaluations] = useState<StudentEvaluation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const data = (await apiService.getStudentEvaluations()) as unknown as StudentEvaluation[];
      setEvaluations(data || []);
    } catch (err: Error | unknown) {
      setError((err as Error).message || 'Failed to load evaluations');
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

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Mes Évaluations</h1>
        <p className="text-gray-600 mt-2">Évaluations reçues des médecins</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {evaluations.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Inbox className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Vous n'avez pas encore d'évaluations</p>
        </div>
      ) : (
        <div className="space-y-4">
          {evaluations.map((evalue: StudentEvaluation) => (
            <div key={evalue.id} className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Évaluation #{evalue.id}</h3>
                  <p className="text-gray-600">Date: {evalue.createdAt ? new Date(evalue.createdAt).toLocaleDateString() : 'N/A'}</p>
                  <p className="text-gray-600">Score: {evalue.score}/20</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.round(evalue.score / 20)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-2xl font-bold text-blue-600">{evalue.score}/100</span>
                </div>
              </div>
              {evalue.comments && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-800">{evalue.comments}</p>
                </div>
              )}
              <p className="text-sm text-gray-500 mt-4">
                Évalué le: {new Date(evalue.createdAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
