import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Bell, LogOut } from 'lucide-react'

const pageTitles = {
  '/dashboard':       'Dashboard',
  '/projects':        'Projects',
  '/vulnerabilities': 'Vulnerabilities',
  '/reports':         'Reports',
  '/users':           'Users',
}

function getTitle(pathname) {
  if (pathname.startsWith('/projects/')) return 'Project Detail'
  return pageTitles[pathname] ?? 'SSEMS'
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const roleCls = user?.role === 'ADMIN'
    ? 'bg-blue-50 text-blue-700 border border-blue-200'
    : 'bg-slate-50 text-slate-700 border border-slate-200'

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-100 shrink-0">
      <h1
        className="text-lg font-semibold text-slate-800"
        style={{ fontFamily: "'Syne', sans-serif" }}
      >
        {getTitle(pathname)}
      </h1>

      <div className="flex items-center gap-3">
        {/* Bell — decorative */}
        <button
          type="button"
          aria-label="Notifications"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <Bell size={18} />
        </button>

        {/* Role badge */}
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${roleCls}`}
              style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {user?.role}
        </span>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
