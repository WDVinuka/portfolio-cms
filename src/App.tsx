import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Home from './pages/Home'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import ProfileManagement from './pages/ProfileManagement'
import ProjectCategoryPage from './pages/ProjectCategoryPage'

import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/auth/ProtectedRoute'

import AboutManagement from './pages/AboutManagement'
import SkillsManagement from './pages/SkillsManagement'
import EducationManagement from './pages/EducationManagement'
import ExperienceManagement from './pages/ExperienceManagement'
import ProjectsManagement from './pages/ProjectsManagement'
import AppearanceManagement from './pages/AppearanceManagement'
import AccountSettings from './pages/AccountSettings'
import SiteSettingsManagement from './pages/SiteSettingsManagement'
import ProjectDetailsPage from './pages/ProjectDetailsPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public website */}
          <Route path="/" element={<Home />} />

          {/* Public project category pages */}
          <Route
            path="/photography"
            element={<ProjectCategoryPage category="Photography" />}
          />
          
          <Route
            path="/projects/:projectId" 
            element={<ProjectDetailsPage />}
          />

          <Route
            path="/cinematography"
            element={<ProjectCategoryPage category="Cinematography" />}
          />

          {/* Admin login */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected admin pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/profile" element={<ProfileManagement />} />
            <Route path="/admin/about" element={<AboutManagement />} />
            <Route path="/admin/skills" element={<SkillsManagement />} />
            <Route path="/admin/education" element={<EducationManagement />} />
            <Route path="/admin/experience" element={<ExperienceManagement />} />
            <Route path="/admin/projects" element={<ProjectsManagement />} />
            <Route path="/admin/appearance" element={<AppearanceManagement />} />
            <Route path="/admin/account" element={<AccountSettings />} />
            <Route path="/admin/settings" element={<SiteSettingsManagement />} />
          </Route>

          {/* Unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App