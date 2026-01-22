import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import apiService from "../../../services/apiService";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
};

export default function EditUser() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'STUDENT',
    isActive: true
  });

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const users = (await apiService.getAllUsers()) as unknown as User[];
      const foundUser = users.find(u => u.id.toString() === id);
      if (foundUser) {
        setUser(foundUser);
        setFormData({
          name: foundUser.name,
          email: foundUser.email,
          role: foundUser.role,
          isActive: foundUser.isActive
        });
      } else {
        setError('Utilisateur non trouvé');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchUser();
    }
  }, [id, fetchUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSubmitting(true);
      setError(null);

      // Update email if changed
      if (formData.email !== user.email) {
        await apiService.updateUserEmail(user.id, formData.email);
      }

      // Update status if changed
      if (formData.isActive !== user.isActive) {
        if (formData.isActive) {
          await apiService.reactivateUser(user.id);
        } else {
          await apiService.deactivateUser(user.id);
        }
      }

      alert('Utilisateur mis à jour avec succès ✅');
      navigate('/admin/users');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-6 bg-red-50 rounded-lg">
        <p className="text-red-600">{error || 'Utilisateur non trouvé'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Modifier l'utilisateur #{user.id}</h2>
          <p className="text-gray-600 mt-2">Mettez à jour les informations de l'utilisateur</p>
        </div>
        <button
          onClick={() => navigate('/admin/users')}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          Retour
        </button>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              value={formData.name}
              disabled
              className="w-full p-3 border rounded-lg bg-gray-100 text-gray-600"
              placeholder="Nom de l'utilisateur"
            />
            <p className="text-xs text-gray-500 mt-1">Le nom ne peut pas être modifié</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="email@exemple.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
            <select
              value={formData.role}
              disabled
              className="w-full p-3 border rounded-lg bg-gray-100 text-gray-600"
            >
              <option value="STUDENT">Étudiant</option>
              <option value="DOCTOR">Médecin</option>
              <option value="HOSPITAL">Hôpital</option>
              <option value="ADMIN">Administrateur</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Le rôle ne peut pas être modifié</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
              Compte actif
            </label>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => navigate('/admin/users')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 flex items-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Mettre à jour
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
