import { useEffect, useState } from 'react';
import { Loader2, Plus, Edit2, Trash2 } from 'lucide-react';
import apiService from '../../services/apiService';

interface Internship {
  id: string;
  title: string;
  description: string;
  serviceId?: string;
  serviceName?: string;
  startDate?: string;
  endDate?: string;
  slots?: number;
  requirements?: string;
}

export interface CreateInternshipForm {
  title: string;
  description: string;
  serviceId: string;
  startDate: string;
  endDate: string;
  slots: number;
  requirements: string;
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
    serviceId: '',
    startDate: '',
    endDate: '',
    slots: 1,
    requirements: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchInternships(), fetchServices()]);
  };

  const fetchServices = async () => {
    try {
      const data = (await apiService.getHospitalServices()) as unknown as ServiceOption[];
      setServices(Array.isArray(data) ? data : []);
      if (!form.serviceId && Array.isArray(data) && data[0]?.id) {
        setForm((prev) => ({ ...prev, serviceId: data[0].id }));
      }
    } catch (err) {
      // On ne bloque pas l'écran si la liste des services échoue
      console.error(err);
    }
  };

  const fetchInternships = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getHospitalInternships()) as unknown as Internship[];
      setInternships(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load internships');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      if (editingId) {
        await apiService.updateInternship(Number(editingId), form);
        setInternships(
          internships.map((i) => (i.id === editingId ? { ...i, ...form } : i))
        );
      } else {
        await apiService.createInternship(form);
        await fetchInternships();
      }

      resetForm();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save internship');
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
      serviceId: internship.serviceId || '',
      startDate: internship.startDate || '',
      endDate: internship.endDate || '',
      slots: internship.slots ?? 1,
      requirements: internship.requirements || '',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      serviceId: services[0]?.id || '',
      startDate: '',
      endDate: '',
      slots: 1,
      requirements: '',
    });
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

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Stages</h1>
          <p className="text-gray-600 mt-2">Gérez les annonces de stages</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Titre"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <select
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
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

          <textarea
            placeholder="Exigences"
            value={form.requirements}
            onChange={(e) => setForm({ ...form, requirements: e.target.value })}
            rows={2}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Places"
              min={1}
              value={form.slots}
              onChange={(e) =>
                setForm({ ...form, slots: Number(e.target.value) || 1 })
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={resetForm}
              disabled={submitting}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {editingId ? 'Mettre à jour' : 'Créer'}
            </button>
          </div>
        </div>
      )}

      {/* Internships List */}
      {internships.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {internships.map((internship) => (
            <div
              key={internship.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition space-y-3"
            >
              <h3 className="font-bold text-lg text-gray-800">{internship.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{internship.description}</p>

              <div className="space-y-2">
                <p className="text-xs text-gray-500">
                  <strong>Service:</strong> {internship.serviceName || '—'}
                </p>
                <p className="text-xs text-gray-500">
                  <strong>Période:</strong> {new Date(internship.startDate).toLocaleDateString()} -{' '}
                  {new Date(internship.endDate).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-500">
                  <strong>Places:</strong> {internship.slots}
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => handleEdit(internship)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition"
                >
                  <Edit2 className="w-3 h-3" />
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(internship.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition"
                >
                  <Trash2 className="w-3 h-3" />
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Aucun stage créé</p>
        </div>
      )}
    </div>
  );
}
