import { useEffect, useState } from 'react';
import { Loader2, Trash2, Upload, FileText, Download } from 'lucide-react';
import apiService from '../../services/apiService';

type StudentDocument = {
  path: string;
  filename: string;
  size?: number;
  uploadedAt?: string;
};

export default function StudentDocuments() {
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getStudentDocuments();
      
      // L'API retourne {documents: [...], count: 1}
      const data = response.data || response;
      
      if (data && data.documents) {
        setDocuments(Array.isArray(data.documents) ? data.documents : []);
      } else {
        setDocuments([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    try {
      setUploading(true);
      await apiService.uploadDocuments(Array.from(selectedFiles));
      setSelectedFiles(null);
      await fetchDocuments();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Échec de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc: StudentDocument) => {
    if (!confirm(`Supprimer ${doc.filename} ?`)) return;
    try {
      await apiService.deleteStudentDocument(doc.path);
      setDocuments((prev) => prev.filter((d) => d.path !== doc.path));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Échec de la suppression');
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportProfile = async () => {
    try {
      const blob = (await apiService.exportStudentProfilePDF()) as unknown as Blob;
      downloadBlob(blob, 'profil.pdf');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Échec de l’export profil');
    }
  };

  const exportApplications = async () => {
    try {
      const blob = (await apiService.exportStudentApplicationsPDF()) as unknown as Blob;
      downloadBlob(blob, 'candidatures.pdf');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Échec de l’export candidatures');
    }
  };

  const exportEvaluations = async () => {
    try {
      const blob = (await apiService.exportStudentEvaluationsPDF()) as unknown as Blob;
      downloadBlob(blob, 'evaluations.pdf');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Échec de l’export évaluations');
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
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Pièces justificatives</h1>
          <p className="text-gray-600 mt-2">
            Déposez vos relevés, attestations, CV et exportez vos données en PDF.
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={exportProfile}
            className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Profil PDF
          </button>
          <button
            onClick={exportApplications}
            className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Candidatures PDF
          </button>
          <button
            onClick={exportEvaluations}
            className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Évaluations PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ajouter des fichiers</label>
            <input
              type="file"
              multiple
              onChange={(e) => setSelectedFiles(e.target.files)}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-1">Formats recommandés : PDF/JPG/PNG. Taille max selon backend.</p>
          </div>
          <button
            onClick={handleUpload}
            disabled={uploading || !selectedFiles || selectedFiles.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Uploader
          </button>
        </div>
      </div>

      {documents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {documents.map((doc) => {
            // Si doc est une chaîne (chemin), extraire le nom du fichier
            const docPath = typeof doc === 'string' ? doc : doc.path;
            const filename = typeof doc === 'string' ? docPath.split('/').pop() || docPath : doc.filename;
            
            return (
              <div
                key={docPath}
                className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 truncate" title={filename}>
                      {filename.length > 20 ? filename.substring(0, 20) + '...' : filename}
                    </p>
                    <p className="text-sm text-gray-500 truncate" title={docPath}>
                      {docPath.length > 30 ? docPath.substring(0, 30) + '...' : docPath}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-gray-400">
                    Fichier
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.open(`http://localhost:3000${docPath}`, '_blank')}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Télécharger"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete({ path: docPath, filename })}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Aucun document pour le moment.</p>
        </div>
      )}
    </div>
  );
}

