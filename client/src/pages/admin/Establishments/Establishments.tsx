export default function Establishments() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">
        Liste des établissements et services
      </h2>

      {/* Liste établissements */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">Établissements</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <h4 className="font-semibold">CHU Alger</h4>
            <p>Services : 12</p>
            <p>Capacité : 40 étudiants</p>
          </div>

          <div className="p-4 border rounded-lg">
            <h4 className="font-semibold">Hôpital Oran</h4>
            <p>Services : 8</p>
            <p>Capacité : 30 étudiants</p>
          </div>

          <div className="p-4 border rounded-lg">
            <h4 className="font-semibold">Hôpital Constantine</h4>
            <p>Services : 6</p>
            <p>Capacité : 25 étudiants</p>
          </div>
        </div>
      </section>
    </div>
  );
}
