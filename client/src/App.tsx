import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';

// Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import DashboardRedirect from './pages/DashboardRedirect';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentApplications from './pages/student/Applications';
import StudentEvaluations from './pages/student/Evaluations';
import StudentProfile from './pages/student/Profile';
import StudentInternships from './pages/student/Internships';
import StudentDocuments from './pages/student/Documents';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorApplications from './pages/doctor/Applications';
import DoctorEvaluations from './pages/doctor/Evaluations';
import DoctorProfile from './pages/doctor/Profile';

// Hospital Pages
import HospitalDashboard from './pages/hospital/Dashboard';
import HospitalInternships from './pages/hospital/Internships.tsx';
import HospitalServices from './pages/hospital/Services';
import HospitalApplications from './pages/hospital/Applications';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users/UsersList';
import CreateUser from './pages/admin/Users/CreateUser';
import EditUser from './pages/admin/Users/EditUser';
import Establishments from './pages/admin/Establishments/Establishments';
import Reports from './pages/admin/Reports/Reports';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Dashboard Redirect */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />

          
          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <Navigate to="/student/dashboard" replace />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <StudentDashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/internships"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <StudentInternships />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/applications"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <StudentApplications />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/evaluations"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <StudentEvaluations />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <StudentProfile />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/documents"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout role="STUDENT">
                  <StudentDocuments />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Doctor Routes */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <AppLayout role="DOCTOR">
                  <Navigate to="/doctor/dashboard" replace />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <AppLayout role="DOCTOR">
                  <DoctorDashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/applications"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <AppLayout role="DOCTOR">
                  <DoctorApplications />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/evaluations"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <AppLayout role="DOCTOR">
                  <DoctorEvaluations />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/profile"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <AppLayout role="DOCTOR">
                  <DoctorProfile />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Hospital Routes */}
          <Route
            path="/hospital"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <AppLayout role="HOSPITAL">
                  <Navigate to="/hospital/dashboard" replace />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/dashboard"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <AppLayout role="HOSPITAL">
                  <HospitalDashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/internships"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <AppLayout role="HOSPITAL">
                  <HospitalInternships />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/services"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <AppLayout role="HOSPITAL">
                  <HospitalServices />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/applications"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <AppLayout role="HOSPITAL">
                  <HospitalApplications />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <Navigate to="/admin/dashboard" replace />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <AdminDashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <AdminUsers />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/create"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <CreateUser />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/users/edit/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <EditUser />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/establishments"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <Establishments />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AppLayout role="ADMIN">
                  <Reports />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Default Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
