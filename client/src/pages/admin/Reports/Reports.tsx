import { useState, useEffect } from 'react';
import { Loader2, Download, FileText, Database, Users, Calendar } from 'lucide-react';
import axios from 'axios';

// Créer une instance axios directement pour éviter les problèmes d'importation
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Ajouter un intercepteur pour inclure le token d'authentification
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Créer des méthodes d'exportation directement
const exportGlobalStatsPDF = () => {
  return api.get('/export/global-stats/pdf', { responseType: 'blob' });
};

const exportStudentsExcel = () => {
  return api.get('/export/students/excel', { responseType: 'blob' });
};

const exportHospitalsExcel = () => {
  return api.get('/export/hospitals/excel', { responseType: 'blob' });
};

interface Report {
  id: string;
  name: string;
  type: 'PDF' | 'Excel';
  description: string;
  generatedAt: string;
  downloadUrl: string;
}

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentReports, setRecentReports] = useState<Report[]>([]);

  useEffect(() => {
    // Simulate recent reports - in a real app, this would come from an API
    setRecentReports([
      {
        id: '1',
        name: 'Rapport global',
        type: 'PDF',
        description: 'Statistiques complètes du système',
        generatedAt: new Date().toISOString(),
        downloadUrl: '/export/global-stats/pdf'
      },
      {
        id: '2',
        name: 'Liste Étudiants',
        type: 'Excel',
        description: 'Données complètes des étudiants',
        generatedAt: new Date(Date.now() - 86400000).toISOString(),
        downloadUrl: '/export/students/excel'
      },
      {
        id: '3',
        name: 'Liste Hôpitaux',
        type: 'Excel',
        description: 'Données complètes des hôpitaux',
        generatedAt: new Date(Date.now() - 172800000).toISOString(),
        downloadUrl: '/export/hospitals/excel'
      }
    ]);
  }, []);

  const handleExport = async (exportFunction: () => Promise<{data: Blob}>, filename: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await exportFunction();
      
      // Create download link - response.data contains the blob when responseType is 'blob'
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadRecent = async (report: Report) => {
    try {
      setLoading(true);
      setError(null);
      
      let response: {data: Blob};
      switch (report.downloadUrl) {
        case '/export/global-stats/pdf':
          response = await exportGlobalStatsPDF();
          break;
        case '/export/students/excel':
          response = await exportStudentsExcel();
          break;
        case '/export/hospitals/excel':
          response = await exportHospitalsExcel();
          break;
        default:
          throw new Error('Unknown export type');
      }
      
      // Create download link - response.data contains the blob when responseType is 'blob'
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${report.name.toLowerCase().replace(/\s+/g, '_')}.${report.type.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Rapports et Exports</h2>
          <p className="text-gray-600 mt-2">Générez et téléchargez des rapports statistiques</p>
        </div>
        {error && (
          <div className="px-4 py-2 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-6 flex items-center gap-2">
          <Download className="w-5 h-5 text-blue-600" />
          Générer un rapport
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Global Stats PDF */}
          <button
            onClick={() => {
              if (exportGlobalStatsPDF) {
                handleExport(exportGlobalStatsPDF, 'global_stats.pdf');
              } else {
                setError('Service API non disponible');
              }
            }}
            disabled={loading}
            className="flex items-center gap-3 p-4 border-2 border-blue-200 rounded-lg hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-800">Rapport Global</div>
              <div className="text-sm text-gray-500">PDF • Statistiques complètes</div>
            </div>
          </button>

          {/* Students Excel */}
          <button
            onClick={() => {
              if (exportStudentsExcel) {
                handleExport(exportStudentsExcel, 'students.xlsx');
              } else {
                setError('Service API non disponible');
              }
            }}
            disabled={loading}
            className="flex items-center gap-3 p-4 border-2 border-green-200 rounded-lg hover:bg-green-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-800">Liste Étudiants</div>
              <div className="text-sm text-gray-500">Excel • Données complètes</div>
            </div>
          </button>

          {/* Hospitals Excel */}
          <button
            onClick={() => {
              if (exportHospitalsExcel) {
                handleExport(exportHospitalsExcel, 'hospitals.xlsx');
              } else {
                setError('Service API non disponible');
              }
            }}
            disabled={loading}
            className="flex items-center gap-3 p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Database className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-800">Liste Hôpitaux</div>
              <div className="text-sm text-gray-500">Excel • Données complètes</div>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-6 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Rapports Récents
        </h3>

        <div className="space-y-4">
          {recentReports.map((report) => (
            <div
              key={report.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <div>
                <h4 className="font-medium text-gray-800">{report.name}</h4>
                <p className="text-sm text-gray-500">{report.description}</p>
                <p className="text-xs text-gray-400">
                  Généré le {new Date(report.generatedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => {
                  handleDownloadRecent(report);
                }}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Télécharger
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="text-gray-600">Génération en cours...</span>
          </div>
        </div>
      )}
    </div>
  );
}
