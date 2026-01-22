import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/apiService';
import { User, Mail, Save, Download } from 'lucide-react';

interface DoctorProfile {
  id: number;
  firstName: string;
  lastName: string;
  user?: {
    id: number;
    email: string;
    role: string;
  };
  email?: string; // Pour compatibilité
  role?: string;
  hospital?: {
    id: number;
    name: string;
    address: string;
    phone: string;
  };
  services?: Array<{
    id: number;
    name: string;
    description: string;
  }>;
  speciality?: string;
  department?: string;
}

export default function DoctorProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({ 
    firstName: '', 
    lastName: '',
    speciality: '',
    department: ''
  });

  const handleExportProfile = async () => {
    try {
      setIsExporting(true);
      const response = await apiService.exportDoctorProfilePDF();
      
      if (response.data instanceof Blob) {
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'doctor_profile.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        setError("Export failed: Invalid response format");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await apiService.getDoctorProfile();
      console.log('Full API response:', response);
      console.log('Response data:', response.data);
      
      // L'API peut retourner les données soit dans response.data soit directement dans response
      const data = response.data || response;
      console.log('Final data:', data);
      
      if (!data) {
        setError('Aucune donnée de profil reçue');
        return;
      }
      
      setProfile(data);
      
      // Extraire la spécialité du premier service si disponible
      const speciality = data.services && data.services.length > 0 ? data.services[0].name : '';
      
      setFormData({ 
        firstName: data.firstName || '', 
        lastName: data.lastName || '',
        speciality: speciality,
        department: data.hospital?.name || ''
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      await apiService.updateDoctorProfile(formData);
      if (profile) {
        setProfile({ 
          ...profile, 
          ...formData,
          // Mettre à jour le service si spécialité change
          services: formData.speciality ? [{id: 1, name: formData.speciality, description: ''}] : (profile.services || [])
        });
      }
      setIsEditing(false);
      setSuccess('Profil mis à jour avec succès!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setIsSaving(false);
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
        <h1 className="text-3xl font-bold text-gray-800">Mon Profil</h1>
        <p className="text-gray-600 mt-2">Gérez vos informations personnelles</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
          {success}
        </div>
      )}

      <div className="bg-white rounded-lg shadow max-w-2xl">
        {/* Avatar Section */}
        <div className="bg-gradient-to-r from-green-500 to-green-700 p-8 text-white rounded-t-lg">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center">
              <User className="w-12 h-12 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{profile?.firstName || ''} {profile?.lastName || ''}</h2>
              <p className="text-green-100">{profile?.user?.email || profile?.email || ''}</p>
              {profile?.services && profile.services.length > 0 && (
                <p className="text-green-200">{profile.services[0].name}</p>
              )}
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="p-8">
          <div className="space-y-6">
            {/* Email (Read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-lg">
                <Mail className="w-5 h-5 text-gray-600" />
                <input
                  type="email"
                  value={profile?.user?.email || profile?.email}
                  disabled
                  className="bg-transparent outline-none flex-1 text-gray-800"
                />
              </div>
            </div>

            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
              />
            </div>

            {/* Speciality */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Spécialité</label>
              <input
                type="text"
                name="speciality"
                value={formData.speciality}
                onChange={handleInputChange}
                disabled={!isEditing}
                placeholder="Ex: Cardiologie, Pédiatrie..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Département</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                disabled={!isEditing}
                placeholder="Ex: Urgences, Chirurgie..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
              />
            </div>

            {/* Role (Read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rôle</label>
              <input
                type="text"
                value={user?.role}
                disabled
                className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg outline-none text-gray-800"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mt-8">
            {!isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition duration-200"
                >
                  Modifier le profil
                </button>
                <button
                  onClick={handleExportProfile}
                  disabled={isExporting}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition duration-200"
                >
                  <Download className="w-4 h-4" />
                  {isExporting ? 'Exportation...' : 'Exporter PDF'}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium py-2 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {isSaving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    if (profile) {
                      const speciality = profile.services && profile.services.length > 0 ? profile.services[0].name : '';
                      setFormData({ 
                        firstName: profile.firstName || '', 
                        lastName: profile.lastName || '',
                        speciality: speciality,
                        department: profile.hospital?.name || ''
                      });
                    }
                  }}
                  className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-medium py-2 rounded-lg transition duration-200"
                >
                  Annuler
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
