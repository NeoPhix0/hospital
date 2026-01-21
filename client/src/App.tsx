import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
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

// Hospital Pages
import HospitalDashboard from './pages/hospital/Dashboard';
import HospitalInternships from './pages/hospital/Internships';
import HospitalServices from './pages/hospital/Services';
import HospitalApplications from './pages/hospital/Applications';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users/UsersList';
import CreateUser from './pages/admin/Users/CreateUser';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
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
                <Navigate to="/student/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/internships"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentInternships />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/applications"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/evaluations"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentEvaluations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/documents"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDocuments />
              </ProtectedRoute>
            }
          />

          {/* Doctor Routes */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <Navigate to="/doctor/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/applications"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <DoctorApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/evaluations"
            element={
              <ProtectedRoute allowedRoles={['DOCTOR']}>
                <DoctorEvaluations />
              </ProtectedRoute>
            }
          />

          {/* Hospital Routes */}
          <Route
            path="/hospital"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <Navigate to="/hospital/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/dashboard"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <HospitalDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/internships"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <HospitalInternships />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/services"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <HospitalServices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/applications"
            element={
              <ProtectedRoute allowedRoles={['HOSPITAL']}>
                <HospitalApplications />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Navigate to="/admin/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/create"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <CreateUser />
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
