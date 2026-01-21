import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-12 h-12 text-red-600" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">Accès Refusé</h1>
        <p className="text-red-100 text-lg mb-8">
          Vous n'avez pas les droits d'accès nécessaires pour cette page.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-white text-red-600 hover:bg-red-50 font-medium py-3 px-8 rounded-lg transition duration-200"
        >
          Retour au tableau de bord
        </button>
      </div>
    </div>
  );
}
