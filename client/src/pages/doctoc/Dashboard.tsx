import StatCard from "../../components/dashboard/StatCard";
import { CheckCircle, XCircle, ClipboardList } from "lucide-react";

export default function DoctorDashboard() {
  return (
    <div className="space-y-8">
      {/* Titre */}
      <h2 className="text-2xl font-bold">Tableau de bord – Chef de service</h2>

      {/* Statistiques */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Candidatures en attente"
          value={5}
          icon={<ClipboardList className="w-6 h-6" />}
        />
        <StatCard
          title="Étudiants en stage"
          value={8}
          icon={<CheckCircle className="w-6 h-6" />}
        />
        <StatCard
          title="Évaluations à faire"
          value={3}
          icon={<XCircle className="w-6 h-6" />}
        />
      </div>

      {/* Candidatures reçues */}
      <section className="space-y-4">
        <h3 className="font-semibold text-lg">Candidatures reçues</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {/* Carte candidature */}
          <div className="bg-white rounded-xl shadow p-5 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold">Amine B.</h4>
                <p className="text-sm text-gray-500">Informatique médicale</p>
              </div>

              <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                En attente
              </span>
            </div>

            <p className="text-sm text-gray-500">📅 Candidature : 12/01/2026</p>

            <div className="flex gap-2 pt-2">
              <button className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
                Accepter
              </button>
              <button className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
                Rejeter
              </button>
            </div>
          </div>

          {/* Carte candidature */}
          <div className="bg-white rounded-xl shadow p-5 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold">Sara K.</h4>
                <p className="text-sm text-gray-500">Biologie</p>
              </div>

              <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                En attente
              </span>
            </div>

            <p className="text-sm text-gray-500">📅 Candidature : 10/01/2026</p>

            <div className="flex gap-2 pt-2">
              <button className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
                Accepter
              </button>
              <button className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
                Rejeter
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
