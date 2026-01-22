import { useEffect, useMemo, useState, useCallback } from 'react';
import { Loader2, Search, MapPin, Calendar, Users, Send } from 'lucide-react';
import apiService from '../../services/apiService';

type Internship = {
  id: number;
  title: string;
  description: string;
  duration?: string;
  slots?: number;
  hospitalName?: string;
  serviceName?: string;
  startDate?: string;
  endDate?: string;
};

export default function StudentInternships() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const [userApplications, setUserApplications] = useState<number[]>([]); // IDs des stages où l'étudiant a postulé

  const fetchData = useCallback(async () => {
    await Promise.all([fetchInternships(), fetchUserApplications()]);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchUserApplications = async () => {
    try {
      const response = await apiService.getStudentApplications() as unknown as {data: Array<Record<string, unknown>>};
      console.log('Raw applications response:', response);
      const internshipIds = response.data?.map(app => 
        (app as {internshipId?: number}).internshipId || 
        (app as {internship?: {id?: number}}).internship?.id
      ).filter((id): id is number => id !== undefined) || [];
      setUserApplications(internshipIds);
      console.log('User applications:', internshipIds);
    } catch (err) {
      console.error('Fetch user applications error:', err);
      setUserApplications([]);
    }
  };

  const fetchInternships = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = (await apiService.getAvailableInternships()) as unknown as {data: Internship[], total: number, page: number, limit: number, totalPages: number};
      console.log('Student internships response:', response);
      setInternships(response.data || []);
    } catch (err) {
      console.error('Fetch student internships error:', err);
      setError(err instanceof Error ? err.message : 'Impossible de charger les stages');
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return internships;
    return internships.filter((i) => {
      const hay = [
        i.title,
        i.description,
        i.hospitalName,
        i.serviceName,
        i.duration,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [internships, query]);

  const apply = async (internshipId: number) => {
    try {
      setApplyingId(internshipId);
      await apiService.applyToInternship(internshipId);
      alert('Candidature envoyée ✅');
      // Ajouter le stage à la liste des applications
      setUserApplications(prev => [...prev, internshipId]);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Échec de la candidature');
    } finally {
      setApplyingId(null);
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
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Stages disponibles</h1>
          <p className="text-gray-600 mt-2">
            Recherchez une annonce et postulez en un clic.
          </p>
        </div>

        <div className="w-full md:w-96">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher (service, hôpital, titre...)"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((internship) => (
            <div
              key={internship.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition space-y-3"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-800">{internship.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-3">
                  {internship.description || '—'}
                </p>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{internship.hospitalName || 'Établissement'}</span>
                  {internship.serviceName ? (
                    <span className="text-gray-400">•</span>
                  ) : null}
                  {internship.serviceName ? <span>{internship.serviceName}</span> : null}
                </div>

                {(internship.startDate || internship.endDate) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>
                      {internship.startDate
                        ? new Date(internship.startDate).toLocaleDateString('fr-FR')
                        : '—'}{' '}
                      →{' '}
                      {internship.endDate
                        ? new Date(internship.endDate).toLocaleDateString('fr-FR')
                        : '—'}
                    </span>
                  </div>
                )}

                {typeof internship.slots === 'number' && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span>{internship.slots} place(s)</span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => apply(internship.id)}
                  disabled={applyingId === internship.id || userApplications.includes(internship.id)}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                    userApplications.includes(internship.id)
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white disabled:opacity-50'
                  }`}
                >
                  {applyingId === internship.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : userApplications.includes(internship.id) ? (
                    <span className="text-sm">Déjà postulé</span>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {userApplications.includes(internship.id) ? 'Déjà postulé' : 'Postuler'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Aucune annonce ne correspond à votre recherche.</p>
        </div>
      )}
    </div>
  );
}

