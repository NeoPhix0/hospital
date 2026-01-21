export default function Applications() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">
        Candidatures du service
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

        {/* Carte */}
        <div className="bg-white rounded-xl shadow p-5 space-y-3">
          <div className="flex justify-between">
            <div>
              <h3 className="font-semibold">Amine B.</h3>
              <p className="text-sm text-gray-500">
                Informatique médicale
              </p>
            </div>

            <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
              En attente
            </span>
          </div>

          <p className="text-sm text-gray-500">
            📅 Candidature : 12/01/2026
          </p>

          <div className="flex gap-2 pt-2">
            <button className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
              Accepter
            </button>
            <button className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600">
              Rejeter
            </button>
          </div>
        </div>

        {/* Carte acceptée */}
        <div className="bg-white rounded-xl shadow p-5 space-y-3 opacity-90">
          <div className="flex justify-between">
            <div>
              <h3 className="font-semibold">Sara K.</h3>
              <p className="text-sm text-gray-500">
                Biologie
              </p>
            </div>

            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
              Acceptée
            </span>
          </div>

          <p className="text-sm text-gray-500">
            📅 Début du stage : 01/02/2026
          </p>

          <button className="w-full mt-2 bg-gray-200 text-gray-600 py-2 rounded-lg cursor-not-allowed">
            Déjà traitée
          </button>
        </div>

      </div>
    </div>
  );
}
