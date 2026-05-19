import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './components/layout/MainLayout'
import MobileBlock from './components/MobileBlock'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Vulnerabilities from './pages/Vulnerabilities'
import Reports from './pages/Reports'
import Users from './pages/Users'

const MOBILE_EXEMPT = ['/login', '/register', '/not-supported']

function MobileRedirect() {
  const navigate  = useNavigate()
  const location  = useLocation()

  useEffect(() => {
    function check() {
      const isMobile = window.innerWidth < 1024
      const isExempt = MOBILE_EXEMPT.includes(location.pathname)
      if (isMobile && !isExempt) {
        navigate('/not-supported', { replace: true })
      }
    }

    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [location.pathname, navigate])

  return null
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MobileRedirect />
        <Routes>
          {/* Public routes — no layout */}
          <Route path="/login"         element={<Login />} />
          <Route path="/register"      element={<Register />} />
          <Route path="/not-supported" element={<MobileBlock />} />

          {/* Protected routes — wrapped in MainLayout via nested routing */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard"       element={<Dashboard />} />
            <Route path="/projects"        element={<Projects />} />
            <Route path="/projects/:id"    element={<ProjectDetail />} />
            <Route path="/vulnerabilities" element={<Vulnerabilities />} />
            <Route path="/reports"         element={<Reports />} />

            {/* Admin-only nested route */}
            <Route
              path="/users"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <Users />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
