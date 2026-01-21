import { useParams } from "react-router-dom";

export default function EditUser() {
  const { id } = useParams();

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Modifier l’utilisateur #{id}</h2>

      <div className="bg-white rounded-xl shadow p-6">
        <form className="space-y-4">
          <input type="text" defaultValue="Ali" className="w-full p-3 border rounded-lg" />
          <input type="email" defaultValue="ali@mail.com" className="w-full p-3 border rounded-lg" />
          <select className="w-full p-3 border rounded-lg">
            <option>Étudiant</option>
            <option>Médecin</option>
            <option>Hôpital</option>
          </select>

          <button className="px-4 py-2 bg-yellow-500 text-white rounded-lg">
            Mettre à jour
          </button>
        </form>
      </div>
    </div>
  );
}
