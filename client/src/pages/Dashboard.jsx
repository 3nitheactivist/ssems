import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import { FolderCode, ShieldAlert, AlertTriangle, FileText } from 'lucide-react'

const STAT_CARDS = [
  {
    key:       'projectCount',
    label:     'Total Projects',
    icon:      FolderCode,
    iconBg:    'bg-blue-50',
    iconColor: 'text-blue-600',
    bar:       'bg-blue-500',
  },
  {
    key:       'vulnerabilityCount',
    label:     'Vulnerabilities',
    icon:      ShieldAlert,
    iconBg:    'bg-orange-50',
    iconColor: 'text-orange-500',
    bar:       'bg-orange-500',
  },
  {
    key:       'criticalCount',
    label:     'Critical / High',
    icon:      AlertTriangle,
    iconBg:    'bg-red-50',
    iconColor: 'text-red-500',
    bar:       'bg-red-500',
  },
  {
    key:       'reportCount',
    label:     'Reports Generated',
    icon:      FileText,
    iconBg:    'bg-green-50',
    iconColor: 'text-green-600',
    bar:       'bg-green-500',
  },
]

const STATUS_BADGE = {
  ACTIVE:   'bg-green-50 text-green-700 border border-green-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border border-slate-200',
  ARCHIVED: 'bg-orange-50 text-orange-600 border border-orange-200',
}

const SEVERITY_BADGE = {
  CRITICAL: 'bg-red-100 text-red-700 border border-red-200',
  HIGH:     'bg-orange-100 text-orange-700 border border-orange-200',
  MEDIUM:   'bg-yellow-100 text-yellow-700 border border-yellow-200',
  LOW:      'bg-green-100 text-green-700 border border-green-200',
}

const SEVERITY_META = [
  { key: 'CRITICAL', label: 'Critical',  color: '#ef4444', bar: 'bg-red-500'    },
  { key: 'HIGH',     label: 'High',      color: '#f97316', bar: 'bg-orange-500' },
  { key: 'MEDIUM',   label: 'Medium',    color: '#eab308', bar: 'bg-yellow-500' },
  { key: 'LOW',      label: 'Low',       color: '#22c55e', bar: 'bg-green-500'  },
]

const STATUS_META = [
  { key: 'OPEN',        label: 'Open',        color: '#ef4444', bar: 'bg-red-400'    },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#f59e0b', bar: 'bg-yellow-400' },
  { key: 'RESOLVED',    label: 'Resolved',    color: '#22c55e', bar: 'bg-green-500'  },
]

function Chip({ cls, label }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}
          style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {label}
    </span>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()

  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    api.get('/api/dashboard/stats')
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-slate-400"
         style={{ fontFamily: "'DM Sans', sans-serif" }}>
      Loading...
    </div>
  )
  if (error) return (
    <div className="flex items-center justify-center py-24 text-sm text-red-500"
         style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {error}
    </div>
  )

  const totalVulns = stats.vulnerabilityCount || 1

  return (
    <div className="space-y-5">

      {/* ── Stat cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, iconBg, iconColor, bar }) => (
          <div
            key={key}
            className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
          >
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <span className="text-sm font-medium text-slate-500 leading-tight"
                      style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  {label}
                </span>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                  <Icon size={20} className={iconColor} />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-800"
                 style={{ fontFamily: "'Syne', sans-serif" }}>
                {stats[key]}
              </p>
            </div>
            <div className={`h-1 ${bar}`} />
          </div>
        ))}
      </div>

      {/* ── Recent items ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Recent Projects */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h3 className="font-semibold text-slate-700 text-sm"
                style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Recent Projects
            </h3>
            <Link to="/projects"
                  className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}>
              View all →
            </Link>
          </div>

          {stats.recentProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <FolderCode size={28} className="mb-2 opacity-30" />
              <p className="text-sm" style={{ fontFamily: "'DM Sans', sans-serif" }}>No projects yet</p>
            </div>
          ) : (
            <div className="pb-2">
              {stats.recentProjects.map((p, i) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className={[
                    'flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-slate-50 transition-colors',
                    i < stats.recentProjects.length - 1 ? 'border-b border-slate-50' : '',
                  ].join(' ')}
                >
                  <span className="font-medium text-slate-800 text-sm truncate max-w-[60%]"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    {p.name}
                  </span>
                  <Chip
                    cls={STATUS_BADGE[p.status] ?? 'bg-slate-100 text-slate-600 border border-slate-200'}
                    label={p.status}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Vulnerabilities */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h3 className="font-semibold text-slate-700 text-sm"
                style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Recent Vulnerabilities
            </h3>
            <Link to="/vulnerabilities"
                  className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}>
              View all →
            </Link>
          </div>

          {stats.recentVulnerabilities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <ShieldAlert size={28} className="mb-2 opacity-30" />
              <p className="text-sm" style={{ fontFamily: "'DM Sans', sans-serif" }}>No vulnerabilities yet</p>
            </div>
          ) : (
            <div className="pb-2">
              {stats.recentVulnerabilities.map((v, i) => (
                <div
                  key={v.id}
                  className={[
                    'flex items-center justify-between px-5 py-3',
                    i < stats.recentVulnerabilities.length - 1 ? 'border-b border-slate-50' : '',
                  ].join(' ')}
                >
                  <span className="font-medium text-slate-800 text-sm truncate max-w-[60%]"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    {v.title}
                  </span>
                  <Chip
                    cls={SEVERITY_BADGE[v.severity] ?? 'bg-gray-100 text-gray-700 border border-gray-200'}
                    label={v.severity}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Vulnerability Breakdown ─────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <h3 className="font-semibold text-slate-700 text-sm"
              style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Vulnerability Breakdown
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 border-t border-slate-100">

          {/* By Severity */}
          <div className="px-5 pt-4 pb-6">
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-5">By Severity</p>
            <div className="grid grid-cols-4 gap-4">
              {SEVERITY_META.map(({ key, label, color, bar }) => {
                const count = stats.bySeverity[key] || 0
                const pct   = Math.round((count / totalVulns) * 100)
                return (
                  <div key={key}>
                    <p className="text-2xl font-bold"
                       style={{ fontFamily: "'Syne', sans-serif", color }}>
                      {count}
                    </p>
                    <div className="h-1 rounded-full bg-slate-100 mt-2 mb-2 overflow-hidden">
                      <div className={`h-full rounded-full ${bar} transition-all duration-500`}
                           style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-slate-500" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                      {label}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* By Status */}
          <div className="px-5 pt-4 pb-6">
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-5">By Status</p>
            <div className="grid grid-cols-3 gap-4">
              {STATUS_META.map(({ key, label, color, bar }) => {
                const count = stats.byStatus[key] || 0
                const pct   = Math.round((count / totalVulns) * 100)
                return (
                  <div key={key}>
                    <p className="text-2xl font-bold"
                       style={{ fontFamily: "'Syne', sans-serif", color }}>
                      {count}
                    </p>
                    <div className="h-1 rounded-full bg-slate-100 mt-2 mb-2 overflow-hidden">
                      <div className={`h-full rounded-full ${bar} transition-all duration-500`}
                           style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-slate-500" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                      {label}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>

    </div>
  )
}
