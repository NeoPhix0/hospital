import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import apiService from "../../../services/apiService";
import { useNavigate } from "react-router-dom";

type Role = "STUDENT" | "DOCTOR" | "HOSPITAL";

export default function CreateUser() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [hospitalId, setHospitalId] = useState<number | null>(null);
  const [hospitalName, setHospitalName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDoctor = role === "DOCTOR";
  const isHospital = role === "HOSPITAL";

  const canSubmit = useMemo(() => {
    if (!email || !password) return false;
    
    // Validation du mot de passe
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) return false;
    
    if (role === "STUDENT") return firstName.trim().length >= 2 && lastName.trim().length >= 2;
    if (role === "DOCTOR") return firstName.trim().length >= 2 && lastName.trim().length >= 2 && hospitalId !== null;
    if (role === "HOSPITAL") return hospitalName.trim().length >= 3 && address.trim().length >= 5 && phone.trim().length > 0;
    return false;
  }, [role, email, password, firstName, lastName, hospitalId, hospitalName, address, phone]);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    try {
      setSubmitting(true);
      setError(null);

      if (role === "STUDENT") {
        await apiService.createStudent({ email, password, firstName, lastName });
      } else if (role === "DOCTOR") {
        await apiService.createDoctor({
          email,
          password,
          firstName,
          lastName,
          hospitalId,
        });
      } else {
        await apiService.createHospital({
          email,
          password,
          name: hospitalName,
          address,
          phone,
        });
      }

      alert("Utilisateur créé ✅");
      navigate("/admin/users");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de la création");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Créer un utilisateur</h1>
          <p className="text-gray-600 mt-2">Rôle, identité et informations nécessaires.</p>
        </div>
        <button
          onClick={() => navigate("/admin/users")}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          Retour
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {error ? (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded">{error}</div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="STUDENT">Étudiant</option>
              <option value="DOCTOR">Médecin</option>
              <option value="HOSPITAL">Hôpital</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="email@exemple.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="8+ chars, majuscule, minuscule, chiffre"
            />
            <p className="text-xs text-gray-500 mt-1">
              Minimum 8 caractères: 1 majuscule, 1 minuscule, 1 chiffre
            </p>
          </div>
        </div>

        {/* Student / Doctor common fields */}
        {!isHospital && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  firstName.trim().length > 0 && firstName.trim().length < 2 ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Prénom"
              />
              {firstName.trim().length > 0 && firstName.trim().length < 2 && (
                <p className="text-xs text-red-500 mt-1">Le prénom doit contenir au moins 2 caractères</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  lastName.trim().length > 0 && lastName.trim().length < 2 ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Nom"
              />
              {lastName.trim().length > 0 && lastName.trim().length < 2 && (
                <p className="text-xs text-red-500 mt-1">Le nom doit contenir au moins 2 caractères</p>
              )}
            </div>
          </div>
        )}

        {/* Doctor specific */}
        {isDoctor && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ID Hôpital</label>
              <input
                type="number"
                value={hospitalId ?? ""}
                onChange={(e) => setHospitalId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Utilise l’ID de l’hôpital déjà créé (voir /admin/establishments le cas échéant).
              </p>
            </div>
          </div>
        )}

        {/* Hospital specific */}
        {isHospital && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                <input
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    hospitalName.trim().length > 0 && hospitalName.trim().length < 3 ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="CHU Alger"
                />
                {hospitalName.trim().length > 0 && hospitalName.trim().length < 3 && (
                  <p className="text-xs text-red-500 mt-1">Le nom doit contenir au moins 3 caractères</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    phone.trim().length > 0 && phone.trim().length < 5 ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="+213..."
                />
                {phone.trim().length > 0 && phone.trim().length < 5 && (
                  <p className="text-xs text-red-500 mt-1">Le téléphone doit contenir au moins 5 caractères</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  address.trim().length > 0 && address.trim().length < 5 ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Adresse complète"
              />
              {address.trim().length > 0 && address.trim().length < 5 && (
                <p className="text-xs text-red-500 mt-1">L'adresse doit contenir au moins 5 caractères</p>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Créer l’utilisateur
          </button>
        </div>
      </div>
    </div>
  );
}
