import { useEffect, useState, useCallback } from 'react';
import { Loader2, Plus, Edit2, Trash2 } from 'lucide-react';
import apiService from '../../services/apiService';

interface Internship {
  id: string;
  title: string;
  description: string;
  duration?: string;
  serviceName?: string;
  slots?: number;
}

export interface CreateInternshipForm {
  title: string;
  description: string;
  service: string; // Nom du service, pas l'ID
  duration: string; // Durée, pas dates
  slots: number;
}

interface ServiceOption {
  id: string;
  name: string;
}

export default function HospitalInternships() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [services, setServices] = useState<ServiceOption[]>([]);

  const [form, setForm] = useState<CreateInternshipForm>({
    title: '',
    description: '',
    service: '',
    duration: '',
    slots: 1,
  });

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const response = (await apiService.getHospitalInternships()) as unknown as {data: Internship[], total: number, page: number, limit: number, totalPages: number};
      console.log('Internships response:', response);
      console.log('Internships data:', response.data);
      console.log('First internship structure:', response.data?.[0]);
      setInternships(response.data || []);
    } catch (err) {
      console.error('Fetch internships error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load internships');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = useCallback(async () => {
    try {
      const response = (await apiService.getHospitalServices()) as unknown as {data: ServiceOption[], total: number};
      const servicesData = response.data || [];
      setServices(servicesData);
      if (!form.service && servicesData.length > 0 && servicesData[0]?.name) {
        setForm((prev) => ({ ...prev, service: servicesData[0].name }));
      }
    } catch (err) {
      // On ne bloque pas l'écran si la liste des services échoue
      console.error(err);
    }
  }, [form.service]);

  const fetchData = useCallback(async () => {
    await Promise.all([fetchInternships(), fetchServices()]);
  }, [fetchServices]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async () => {
    console.log('Validation frontend - form:', form);
    
    // Validation frontend
    if (!form.title.trim() || form.title.length < 5) {
      console.log('Validation failed: title');
      alert('Le titre doit contenir au moins 5 caractères');
      return;
    }
    if (!form.description.trim() || form.description.length < 10) {
      console.log('Validation failed: description');
      alert('La description doit contenir au moins 10 caractères');
      return;
    }
    if (!form.service.trim()) {
      console.log('Validation failed: service');
      alert('Veuillez sélectionner un service');
      return;
    }
    if (!form.duration.trim()) {
      console.log('Validation failed: duration');
      alert('Veuillez spécifier une durée');
      return;
    }
    if (form.slots < 1) {
      console.log('Validation failed: slots');
      alert('Le nombre de places doit être supérieur à 0');
      return;
    }

    console.log('Validation passed, submitting...');
    try {
      setSubmitting(true);
      console.log('Submitting internship form:', form);

      if (editingId) {
        console.log('Updating internship:', editingId);
        await apiService.updateInternship(Number(editingId), form as unknown as Record<string, unknown>);
        setInternships(
          internships.map((i) => (i.id === editingId ? { ...i, ...form } : i))
        );
      } else {
        console.log('Creating new internship');
        const response = await apiService.createInternship(form as unknown as Record<string, unknown>);
        console.log('Create internship response:', response);
        await fetchInternships();
      }

      resetForm();
    } catch (err: unknown) {
      console.error('Internship submit error:', err);
      
      // Afficher les erreurs de validation détaillées
      if (err && typeof err === 'object' && 'response' in err) {
        const errorObj = err as { response?: { data?: { errors?: Array<{ msg?: string }> } } };
        if (errorObj.response?.data?.errors) {
          console.log('Validation errors:', errorObj.response.data.errors);
          const errorMessages = errorObj.response.data.errors.map((e) => e.msg || String(e)).join('\n');
          console.log('Error messages:', errorMessages);
          alert(`Erreur de validation:\n${errorMessages}`);
        } else {
          console.log('No validation errors, showing generic error');
          alert(err instanceof Error ? err.message : 'Failed to save internship');
        }
      } else {
        console.log('No validation errors, showing generic error');
        alert(err instanceof Error ? err.message : 'Failed to save internship');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (internshipId: string) => {
    if (!confirm('Êtes-vous sûr?')) return;
    try {
      await apiService.deleteInternship(internshipId);
      setInternships(internships.filter((i) => i.id !== internshipId));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete internship');
    }
  };

  const handleEdit = (internship: Internship) => {
    setEditingId(internship.id);
    setForm({
      title: internship.title,
      description: internship.description,
      service: internship.serviceName || '',
      duration: '', // À calculer ou laisser vide
      slots: internship.slots || 1,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      service: '',
      duration: '',
      slots: 1,
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Stages</h1>
        <p className="text-gray-600 mt-2">Créez et gérez les annonces de stages</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Header with Create Button */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          {internships.length} stage{internships.length > 1 ? 's' : ''} publié{internships.length > 1 ? 's' : ''}
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition duration-200"
        >
          <Plus className="w-5 h-5" />
          Nouveau Stage
        </button>
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-800">
            {editingId ? 'Modifier' : 'Créer'} un stage
          </h2>

          {services.length === 0 && (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
              <p className="font-medium">Aucun service disponible</p>
              <p className="text-sm mt-1">Veuillez d'abord créer des services hospitaliers avant de pouvoir créer des stages.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Titre"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <select
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {services.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />

          <input
            type="text"
            placeholder="Durée (ex: 3 mois, 6 semaines)"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />

          <input
            type="number"
            placeholder="Nombre de places"
            value={form.slots}
            onChange={(e) => setForm({ ...form, slots: parseInt(e.target.value) || 1 })}
            min="1"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />

          <div className="flex gap-4">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-2 rounded-lg transition duration-200 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
              {editingId ? 'Mettre à jour' : 'Créer'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-medium py-2 rounded-lg transition duration-200"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Internships List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Stages publiés</h2>
          {internships.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucun stage publié pour le moment.</p>
          ) : (
            <div className="space-y-4">
              {internships.map((internship) => (
                <div key={internship.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">{internship.title}</h3>
                      <p className="text-gray-600 mt-1">{internship.description}</p>
                      <div className="flex gap-4 mt-2 text-sm text-gray-500">
                        <span>Service: {internship.serviceName || 'Non assigné'}</span>
                        <span>Durée(mois): {internship.duration || 'Non spécifiée'}</span>
                        <span>Places: {internship.slots}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(internship)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(internship.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
