import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PortalLayout from './components/PortalLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import HomeOverview from './pages/HomeOverview';
import SubjectsPage from './pages/SubjectsPage';
import RevisionPlannerPage from './pages/RevisionPlannerPage';
import CreateSyllabusPage from './pages/CreateSyllabusPage';
import ProfilePage from './pages/ProfilePage';
import AuditReportPage from './pages/AuditReportPage';
import InstituteMembersPage from './pages/InstituteMembersPage';
import './App.css';

function Wrap({ children, roles }) {
  return (
    <ProtectedRoute allowedRoles={roles}>
      <PortalLayout>{children}</PortalLayout>
    </ProtectedRoute>
  );
}

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Wrap><HomeOverview /></Wrap>} />
          <Route path="/home" element={<Wrap><HomeOverview /></Wrap>} />
          <Route path="/subjects" element={<Wrap><SubjectsPage /></Wrap>} />
          <Route path="/revision" element={<Wrap><RevisionPlannerPage /></Wrap>} />
          <Route path="/reports" element={<Wrap><AuditReportPage /></Wrap>} />
          <Route path="/manage-syllabus" element={<Wrap roles={['hod']}><CreateSyllabusPage /></Wrap>} />
          <Route path="/members" element={<Wrap roles={['hod']}><InstituteMembersPage /></Wrap>} />
          <Route path="/profile" element={<Wrap><ProfilePage /></Wrap>} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}