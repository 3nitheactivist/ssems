import { NavLink } from 'react-router-dom'
import { LayoutDashboard, FolderCode, ShieldAlert, FileText, Users, Shield } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/dashboard',       label: 'Dashboard',      icon: LayoutDashboard },
  { to: '/projects',        label: 'Projects',        icon: FolderCode },
  { to: '/vulnerabilities', label: 'Vulnerabilities', icon: ShieldAlert },
  { to: '/reports',         label: 'Reports',         icon: FileText },
]

export default function Sidebar() {
  const { user } = useAuth()

  const links = user?.role === 'ADMIN'
    ? [...navItems, { to: '/users', label: 'Users', icon: Users }]
    : navItems

  return (
    <aside
      className="fixed top-0 left-0 h-screen w-64 flex flex-col shadow-xl"
      style={{ background: '#0f1623' }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-5 shrink-0 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0"
               style={{ boxShadow: '0 0 12px rgba(59,130,246,0.5)' }}>
            <Shield size={14} color="#fff" />
          </div>
          <div>
            <div className="text-white font-bold text-base tracking-wide leading-none"
                 style={{ fontFamily: "'Syne', sans-serif" }}>
              SSEMS
            </div>
            <div className="text-slate-500 text-[10px] leading-none mt-0.5 tracking-wider">v1.0</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <p className="text-xs text-slate-500 uppercase tracking-widest px-4 mb-2 mt-6">
          Navigation
        </p>
        <ul>
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg mx-3 my-0.5 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5',
                  ].join(' ')
                }
              >
                <Icon size={16} className="flex-shrink-0" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User card */}
      <div className="shrink-0 mx-3 mb-4 p-3 rounded-lg border border-white/[0.06]"
           style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 text-xs font-semibold text-white">
            {user?.name?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div className="min-w-0" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            <div className="text-sm font-medium text-white truncate">{user?.name}</div>
            <div className="text-xs text-slate-500 truncate">{user?.email}</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
