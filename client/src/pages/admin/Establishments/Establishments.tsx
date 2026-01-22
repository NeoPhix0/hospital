import { useEffect, useState } from 'react';
import { Loader2, Building2, Users, MapPin, Mail, Phone, Settings } from 'lucide-react';
import apiService from '../../../services/apiService';

interface Service {
  id: number;
  name: string;
  description: string;
}

interface Establishment {
  id: number;
  name: string;
  address: string;
  phone?: string;
  email: string;
  servicesCount: number;
  capacity: number;
  services: Service[];
  isActive: boolean;
  createdAt: string;
}

export default function Establishments() {
  const [establishments, setEstablishments] = useState<Establishment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    fetchEstablishments();
  }, []);

  const fetchEstablishments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getAdminEstablishments()) as unknown as Establishment[];
      setEstablishments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load establishments');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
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
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Établissements et Services</h2>
          <p className="text-gray-600 mt-2">Gérez les hôpitaux et leurs services</p>
        </div>
        <div className="text-sm text-gray-500">
          {establishments.length} établissement{establishments.length > 1 ? 's' : ''}
        </div>
      </div>

      {establishments.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">Aucun établissement trouvé</p>
        </div>
      ) : (
        <div className="space-y-4">
          {establishments.map((establishment) => (
            <div
              key={establishment.id}
              className="bg-white rounded-xl shadow overflow-hidden"
            >
              {/* Header */}
              <div
                className="p-6 cursor-pointer hover:bg-gray-50 transition"
                onClick={() => toggleExpanded(establishment.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Building2 className="w-6 h-6 text-blue-600" />
                      <h3 className="text-xl font-semibold text-gray-800">
                        {establishment.name}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          establishment.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {establishment.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{establishment.address}</span>
                      </div>
                      {establishment.phone && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{establishment.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-4 h-4" />
                        <span>{establishment.email}</span>
                      </div>
                    </div>

                    <div className="flex gap-6 mt-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Settings className="w-4 h-4 text-purple-600" />
                        <span className="font-medium text-purple-600">
                          {establishment.servicesCount} service{establishment.servicesCount > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-green-600" />
                        <span className="font-medium text-green-600">
                          Capacité: {establishment.capacity} étudiants
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-gray-400">
                    <svg
                      className={`w-5 h-5 transform transition-transform ${
                        expandedId === establishment.id ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Services Details */}
              {expandedId === establishment.id && (
                <div className="border-t border-gray-200 p-6 bg-gray-50">
                  <h4 className="font-semibold text-gray-800 mb-4">Services disponibles</h4>
                  {establishment.services.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {establishment.services.map((service) => (
                        <div
                          key={service.id}
                          className="bg-white p-4 rounded-lg border border-gray-200"
                        >
                          <h5 className="font-medium text-gray-800 mb-1">
                            {service.name}
                          </h5>
                          <p className="text-sm text-gray-600">
                            {service.description || 'Aucune description'}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      Aucun service configuré pour cet établissement
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
