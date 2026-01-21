import axios, { type AxiosInstance } from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle responses
    this.api.interceptors.response.use(
      (response) => response.data,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error.response?.data || error);
      }
    );
  }

  // Auth
  login(email: string, password: string) {
    return this.api.post('/auth/login', { email, password });
  }

  register(email: string, password: string, firstName: string, lastName: string) {
    return this.api.post('/auth/register', { email, password, firstName, lastName });
  }

  // Student
  getStudentProfile() {
    return this.api.get('/student/profile');
  }

  updateStudentProfile(data: Record<string, unknown>) {
    return this.api.put('/student/profile', data);
  }

  getStudentDashboard() {
    return this.api.get('/student/dashboard');
  }

  getStudentApplications() {
    return this.api.get('/student/applications');
  }

  applyToInternship(internshipId: number) {
    return this.api.post('/student/applications', { internshipId });
  }

  getStudentDocuments() {
    return this.api.get('/student/documents');
  }

  uploadDocuments(files: File[]) {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return this.api.post('/student/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  deleteStudentDocument(path: string) {
    return this.api.delete(`/student/documents/${encodeURIComponent(path)}`);
  }

  getStudentEvaluations() {
    return this.api.get('/student/evaluations');
  }

  // Doctor
  getDoctorProfile() {
    return this.api.get('/doctor/profile');
  }

  updateDoctorProfile(data: Record<string, unknown>) {
    return this.api.put('/doctor/profile', data);
  }

  getDoctorApplications() {
    return this.api.get('/doctor/applications');
  }

  acceptApplication(applicationId: number) {
    return this.api.post(`/doctor/applications/${applicationId}/accept`, {});
  }

  rejectApplication(applicationId: number) {
    return this.api.post(`/doctor/applications/${applicationId}/reject`, {});
  }

  getDoctorEvaluations() {
    return this.api.get('/doctor/evaluations');
  }

  createEvaluation(studentId: number, score: number, comments?: string) {
    return this.api.post('/doctor/evaluations', { studentId, score, comments });
  }

  updateEvaluation(evaluationId: number, score?: number, comments?: string) {
    return this.api.put(`/doctor/evaluations/${evaluationId}`, { score, comments });
  }

  // Hospital
  getHospitalProfile() {
    return this.api.get('/hospital/profile');
  }

  updateHospitalProfile(data: Record<string, unknown>) {
    return this.api.put('/hospital/profile', data);
  }

  getHospitalDashboard() {
    return this.api.get('/hospital/dashboard');
  }

  getHospitalInternships() {
    return this.api.get('/hospital/internships');
  }

  createInternship(data: Record<string, unknown>) {
    return this.api.post('/hospital/internships', data);
  }

  updateInternship(internshipId: number, data: Record<string, unknown>) {
    return this.api.put(`/hospital/internships/${internshipId}`, data);
  }

  deleteInternship(internshipId: string) {
    return this.api.delete(`/hospital/internships/${internshipId}`);
  }

  getHospitalApplications() {
    return this.api.get('/hospital/applications');
  }

  getHospitalServices() {
    return this.api.get('/hospital/services');
  }

  createService(data: Record<string, unknown>) {
    return this.api.post('/hospital/services', data);
  }

  updateService(serviceId: string, data: Record<string, unknown>) {
    return this.api.put(`/hospital/services/${serviceId}`, data);
  }

  deleteService(serviceId: string) {
    return this.api.delete(`/hospital/services/${serviceId}`);
  }

  // Public - Internships
  getAvailableInternships() {
    return this.api.get('/internships');
  }

  getInternshipDetails(internshipId: number) {
    return this.api.get(`/internships/${internshipId}`);
  }

  getAllServices() {
    return this.api.get('/services');
  }

  // Admin
  getAdminDashboard() {
    return this.api.get('/admin/dashboard');
  }

  getAdminStats() {
    return this.api.get('/admin/stats');
  }

  getAllUsers(role?: string) {
    return this.api.get('/admin/users', { params: { role } });
  }

  getUserById(userId: number) {
    return this.api.get(`/admin/users/${userId}`);
  }

  createStudent(data: Record<string, unknown>) {
    return this.api.post('/admin/users/student', data);
  }

  createDoctor(data: Record<string, unknown>) {
    return this.api.post('/admin/users/doctor', data);
  }

  createHospital(data: Record<string, unknown>) {
    return this.api.post('/admin/users/hospital', data);
  }

  deactivateUser(userId: number) {
    return this.api.post(`/admin/users/${userId}/deactivate`, {});
  }

  reactivateUser(userId: number) {
    return this.api.post(`/admin/users/${userId}/reactivate`, {});
  }

  updateUserEmail(userId: number, email: string) {
    return this.api.put(`/admin/users/${userId}/email`, { email });
  }

  resetUserPassword(userId: number, newPassword: string) {
    return this.api.post(`/admin/users/${userId}/reset-password`, { newPassword });
  }

  // Doctor
  getDoctorDashboard() {
    return this.api.get('/doctor/dashboard');
  }

  // Export
  exportStudentProfilePDF() {
    return this.api.get('/export/student/profile/pdf', { responseType: 'blob' });
  }

  exportStudentApplicationsPDF() {
    return this.api.get('/export/student/applications/pdf', { responseType: 'blob' });
  }

  exportStudentEvaluationsPDF() {
    return this.api.get('/export/student/evaluations/pdf', { responseType: 'blob' });
  }

  exportStudentsExcel() {
    return this.api.get('/export/students/excel', { responseType: 'blob' });
  }

  exportApplicationsExcel() {
    return this.api.get('/export/applications/excel', { responseType: 'blob' });
  }
}

export default new ApiService();
