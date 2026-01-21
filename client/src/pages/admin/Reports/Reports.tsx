export default function Reports() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Rapports statistiques</h2>

      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">Exporter un rapport</h3>

        <div className="flex flex-col md:flex-row gap-4">
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg">
            Exporter en PDF
          </button>

          <button className="px-4 py-2 bg-green-500 text-white rounded-lg">
            Exporter en CSV
          </button>

          <button className="px-4 py-2 bg-gray-700 text-white rounded-lg">
            Exporter en Excel
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">Derniers rapports générés</h3>

        <ul className="space-y-3">
          <li className="flex justify-between">
            <span>Rapport global – 2024-10-01</span>
            <button className="px-3 py-1 bg-blue-500 text-white rounded-lg">
              Télécharger
            </button>
          </li>
          <li className="flex justify-between">
            <span>Répartition par établissement – 2024-09-20</span>
            <button className="px-3 py-1 bg-blue-500 text-white rounded-lg">
              Télécharger
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
