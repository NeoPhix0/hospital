export default function Evaluations() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">
        Évaluation des étudiants
      </h2>

      <div className="bg-white rounded-xl shadow p-6 max-w-3xl">
        <h3 className="font-semibold mb-4">
          Étudiant : Amine B.
        </h3>

        <form className="space-y-4">

          {/* Compétences */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Compétences
            </label>
            <select className="w-full p-3 border rounded-lg">
              <option>Excellent</option>
              <option>Bon</option>
              <option>Moyen</option>
              <option>Insuffisant</option>
            </select>
          </div>

          {/* Assiduité */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Assiduité
            </label>
            <select className="w-full p-3 border rounded-lg">
              <option>Très bonne</option>
              <option>Bonne</option>
              <option>Moyenne</option>
              <option>Faible</option>
            </select>
          </div>

          {/* Comportement */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Comportement
            </label>
            <select className="w-full p-3 border rounded-lg">
              <option>Professionnel</option>
              <option>Correct</option>
              <option>À améliorer</option>
            </select>
          </div>

          {/* Commentaire */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Commentaire
            </label>
            <textarea
              className="w-full p-3 border rounded-lg"
              rows={4}
              placeholder="Appréciation générale..."
            />
          </div>

          <button className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
            Enregistrer l’évaluation
          </button>
        </form>
      </div>
    </div>
  );
}
