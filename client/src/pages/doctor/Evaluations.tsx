import { useEffect, useState } from 'react';
import { Loader2, Save, Plus, FilePlus2 } from 'lucide-react';
import apiService from '../../services/apiService';

interface StudentEvaluation {
  id: string;
  studentId?: number;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  service: string;
  score: number;
  comments: string;
  createdAt: string;
}

interface EvaluationForm {
  score: number;
  comments: string;
}

interface AcceptedApplication {
  id: string; // application id
  studentId?: number;
  studentName: string;
  internshipTitle: string;
}

type DoctorApplicationItem = {
  id: string;
  studentId?: number;
  studentName: string;
  internshipTitle: string;
  status: string;
};

export default function DoctorEvaluations() {
  const [evaluations, setEvaluations] = useState<StudentEvaluation[]>([]);
  const [accepted, setAccepted] = useState<AcceptedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EvaluationForm>({
    score: 0,
    comments: '',
  });
  const [newEval, setNewEval] = useState<{ studentId: number | null; score: number; comments: string }>({
    studentId: null,
    score: 0,
    comments: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [evals, apps] = await Promise.all([
        apiService.getDoctorEvaluations(),
        apiService.getDoctorApplications(),
      ]);

      const evalsData = Array.isArray(evals) ? (evals as unknown as StudentEvaluation[]) : [];
      setEvaluations(evalsData);

      const appsData = Array.isArray(apps) ? (apps as unknown as DoctorApplicationItem[]) : [];
      const acceptedApps = appsData.filter((a) => a.status === 'ACCEPTED');
      setAccepted(
        acceptedApps.map((a) => ({
          id: a.id,
          studentId: a.studentId,
          studentName: a.studentName,
          internshipTitle: a.internshipTitle,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load evaluations');
    } finally {
      setLoading(false);
    }
  };

  const handleEditStart = (evalue: StudentEvaluation) => {
    setEditingId(evalue.id);
    setForm({
      score: evalue.score,
      comments: evalue.comments,
    });
  };

  const handleSaveEvaluation = async () => {
    try {
      setSubmitting(true);
      if (!editingId) return;

      await apiService.updateEvaluation(Number(editingId), form.score, form.comments);
      setEvaluations(
        evaluations.map((e) =>
          e.id === editingId ? { ...e, score: form.score, comments: form.comments } : e
        )
      );
      setEditingId(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save evaluation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ score: 0, comments: '' });
  };

  const handleCreateEvaluation = async () => {
    if (!newEval.studentId) {
      alert('Sélectionnez un étudiant');
      return;
    }
    try {
      setSubmitting(true);
      await apiService.createEvaluation(newEval.studentId, newEval.score, newEval.comments);
      await fetchData();
      setCreating(false);
      setNewEval({ studentId: null, score: 0, comments: '' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create evaluation');
    } finally {
      setSubmitting(false);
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Évaluations des Étudiants</h1>
          <p className="text-gray-600 mt-2">Créez et gérez les évaluations de performance</p>
        </div>
        <button
          onClick={() => setCreating((v) => !v)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nouvelle évaluation
        </button>
      </div>

      {/* Create form */}
      {creating && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <FilePlus2 className="w-5 h-5" /> Créer une évaluation
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Étudiant (candidatures acceptées)
              </label>
              <select
                value={newEval.studentId ?? ''}
                onChange={(e) =>
                  setNewEval({ ...newEval, studentId: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Sélectionner</option>
                {accepted.map((a) =>
                  a.studentId ? (
                    <option key={a.id} value={a.studentId}>
                      {a.studentName} — {a.internshipTitle}
                    </option>
                  ) : null
                )}
              </select>
              {accepted.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Aucune candidature acceptée pour créer une évaluation.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={newEval.score}
                onChange={(e) => setNewEval({ ...newEval, score: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commentaires</label>
            <textarea
              value={newEval.comments}
              onChange={(e) => setNewEval({ ...newEval, comments: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Appréciation générale..."
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setCreating(false)}
              disabled={submitting}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              onClick={handleCreateEvaluation}
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Créer
            </button>
          </div>
        </div>
      )}

      {/* Evaluations List */}
      {evaluations.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {evaluations.map((evalue) => (
            <div
              key={evalue.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition"
            >
              {editingId === evalue.id ? (
                /* Edit Mode */
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom de l'étudiant
                    </label>
                    <input
                      type="text"
                      value={evalue.studentName}
                      disabled
                      className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Score (0-100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.score}
                      onChange={(e) => setForm({ ...form, score: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex gap-2 mt-2">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            form.score >= (i + 1) * 20
                              ? 'bg-yellow-400 text-yellow-800'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          ★
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Commentaires
                    </label>
                    <textarea
                      value={form.comments}
                      onChange={(e) => setForm({ ...form, comments: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Entrez vos commentaires..."
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={handleCancel}
                      disabled={submitting}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleSaveEvaluation}
                      disabled={submitting}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition disabled:opacity-50"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      Enregistrer
                    </button>
                  </div>
                </div>
              ) : (
                /* View Mode */
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">{evalue.studentName}</h3>
                      <p className="text-sm text-gray-500">{evalue.studentEmail}</p>
                    </div>
                    <button
                      onClick={() => handleEditStart(evalue)}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition text-sm"
                    >
                      Modifier
                    </button>
                  </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Stage</p>
                        <p className="text-sm font-medium text-gray-800">{evalue.internshipTitle}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Service</p>
                        <p className="text-sm font-medium text-gray-800">{evalue.service}</p>
                      </div>
                    </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase mb-2">Score</p>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-xl ${
                              evalue.score >= (i + 1) * 20 ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="text-lg font-bold text-gray-800">{evalue.score}/100</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase mb-2">Commentaires</p>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded border border-gray-200">
                      {evalue.comments || 'Aucun commentaire'}
                    </p>
                  </div>

                  <p className="text-xs text-gray-400">
                    Créée le {new Date(evalue.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Aucune évaluation trouvée</p>
        </div>
      )}
    </div>
  );
}
