import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import SeekerDashboard from './pages/seeker/Dashboard';
import SeekerApplications from './pages/seeker/Applications';
import SeekerInterviews from './pages/seeker/Interviews';
import SeekerProfile from './pages/seeker/Profile';
import EmployerDashboard from './pages/employer/Dashboard';
import EmployerJobs from './pages/employer/Jobs';
import JobForm from './pages/employer/JobForm';
import Applicants from './pages/employer/Applicants';
import EmployerInterviews from './pages/employer/Interviews';
import EmployerAnalytics from './pages/employer/Analytics';
import Company from './pages/employer/Company';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminJobs from './pages/admin/Jobs';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route
                path="/seeker"
                element={
                  <ProtectedRoute roles={['seeker']}>
                    <SeekerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seeker/applications"
                element={
                  <ProtectedRoute roles={['seeker']}>
                    <SeekerApplications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seeker/interviews"
                element={
                  <ProtectedRoute roles={['seeker']}>
                    <SeekerInterviews />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seeker/profile"
                element={
                  <ProtectedRoute roles={['seeker']}>
                    <SeekerProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <EmployerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/jobs"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <EmployerJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/jobs/new"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <JobForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/jobs/:id/edit"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <JobForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/jobs/:id/applicants"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <Applicants />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/interviews"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <EmployerInterviews />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/analytics"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <EmployerAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/company"
                element={
                  <ProtectedRoute roles={['employer']}>
                    <Company />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminUsers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/jobs"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminJobs />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
