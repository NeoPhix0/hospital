import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, Mail, KeyRound } from "lucide-react";
import apiService from "../../../services/apiService";

type User = {
  id: number;
  name: string;
  role: string;
  email: string;
  isActive: boolean;
};

export default function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [mutationLoading, setMutationLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = (await apiService.getAllUsers()) as unknown as User[];
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger les utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const hay = `${u.name} ${u.email} ${u.role}`.toLowerCase();
      return hay.includes(q);
    });
  }, [users, query]);

  const toggleStatus = async (user: User) => {
    try {
      setActionLoading(user.id);
      if (user.isActive) await apiService.deactivateUser(user.id);
      else await apiService.reactivateUser(user.id);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Échec de la mise à jour du statut");
    } finally {
      setActionLoading(null);
    }
  };

  const changeEmail = async (user: User) => {
    const email = prompt("Nouvel email pour " + user.name, user.email);
    if (!email || email === user.email) return;
    try {
      setMutationLoading(user.id);
      await apiService.updateUserEmail(user.id, email);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, email } : u)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Échec de la mise à jour de l'email");
    } finally {
      setMutationLoading(null);
    }
  };

  const resetPassword = async (user: User) => {
    const password = prompt("Nouveau mot de passe pour " + user.name);
    if (!password) return;
    try {
      setMutationLoading(user.id);
      await apiService.resetUserPassword(user.id, password);
      alert("Mot de passe réinitialisé ✅");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Échec de la réinitialisation");
    } finally {
      setMutationLoading(null);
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
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Liste des utilisateurs</h2>

      <Link to="/admin/users/create">
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg mt-4">
          + Créer un utilisateur
        </button>
      </Link>

      <div className="max-w-md">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (nom, email, rôle...)"
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">

        {/* ===== TABLE (Desktop) ===== */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500 border-b">
              <tr>
                <th className="py-2">Nom</th>
                <th>Rôle</th>
                <th>Email</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id} className="border-b">
                  <td className="py-2">{user.name}</td>
                  <td>{user.role}</td>
                  <td>{user.email}</td>

                  <td>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        user.isActive ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {user.isActive ? "Actif" : "Inactif"}
                    </span>
                  </td>

                  <td className="flex items-center gap-3">
                    <Link to={`/admin/users/edit/${user.id}`}>
                      <button className="px-3 py-1 bg-yellow-400 rounded-lg">
                        Modifier
                      </button>
                    </Link>

                    <button
                      onClick={() => changeEmail(user)}
                      disabled={mutationLoading === user.id}
                      className="px-3 py-1 bg-blue-500 text-white rounded-lg flex items-center gap-1 disabled:opacity-50"
                    >
                      <Mail className="w-4 h-4" />
                      Email
                    </button>

                    <button
                      onClick={() => resetPassword(user)}
                      disabled={mutationLoading === user.id}
                      className="px-3 py-1 bg-purple-500 text-white rounded-lg flex items-center gap-1 disabled:opacity-50"
                    >
                      <KeyRound className="w-4 h-4" />
                      Reset
                    </button>

                    {/* SWITCH */}
                    <button
                      onClick={() => toggleStatus(user)}
                      disabled={actionLoading === user.id}
                      className={`relative w-12 h-6 rounded-full transition-all ${
                        user.isActive ? "bg-green-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                          user.isActive ? "translate-x-6" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ===== CARDS (Mobile) ===== */}
        <div className="md:hidden space-y-4">
          {filteredUsers.map(user => (
            <div key={user.id} className="p-4 border rounded-lg">
              <div className="font-semibold">{user.name}</div>
              <div>Rôle : {user.role}</div>
              <div>Email : {user.email}</div>

              <div className="flex items-center justify-between mt-3">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    user.isActive ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {user.isActive ? "Actif" : "Inactif"}
                </span>

                <div className="flex items-center gap-3">
                  <Link to={`/admin/users/edit/${user.id}`}>
                    <button className="px-3 py-1 bg-yellow-400 rounded-lg">
                      Modifier
                    </button>
                  </Link>

                  {/* SWITCH */}
                  <button
                    onClick={() => toggleStatus(user)}
                    disabled={actionLoading === user.id}
                    className={`relative w-12 h-6 rounded-full transition-all ${
                      user.isActive ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                        user.isActive ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
