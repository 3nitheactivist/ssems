import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import { useAuth } from '../context/AuthContext'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Pencil, Trash2, ShieldAlert, ChevronDown } from 'lucide-react'

const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const STATUSES   = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

const SEVERITY_CLASS = {
  CRITICAL: 'bg-red-100 text-red-700 border border-red-200',
  HIGH:     'bg-orange-100 text-orange-700 border border-orange-200',
  MEDIUM:   'bg-yellow-100 text-yellow-700 border border-yellow-200',
  LOW:      'bg-green-100 text-green-700 border border-green-200',
}
const STATUS_CLASS = {
  OPEN:        'bg-red-50 text-red-600 border border-red-200',
  IN_PROGRESS: 'bg-yellow-50 text-yellow-600 border border-yellow-200',
  RESOLVED:    'bg-green-50 text-green-600 border border-green-200',
}

function Chip({ label, classMap }) {
  const cls = classMap[label] ?? 'bg-slate-100 text-slate-600 border border-slate-200'
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {label.replace('_', ' ')}
    </span>
  )
}

function FilterSelect({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="appearance-none h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 shadow-sm outline-none focus:border-blue-500 transition-colors cursor-pointer"
      >
        {children}
      </select>
      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
    </div>
  )
}

const EMPTY_FORM = { title: '', description: '', severity: 'LOW', status: 'OPEN', cvssScore: '' }

export default function Vulnerabilities() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [vulns, setVulns]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  const [filterSeverity, setFilterSeverity] = useState('ALL')
  const [filterStatus, setFilterStatus]     = useState('ALL')

  const [editTarget, setEditTarget]   = useState(null)
  const [form, setForm]               = useState(EMPTY_FORM)
  const [submitting, setSubmitting]   = useState(false)
  const [formError, setFormError]     = useState(null)

  function fetchVulns() {
    api.get('/api/vulnerabilities')
      .then(res => setVulns(res.data))
      .catch(() => setError('Failed to load vulnerabilities'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchVulns() }, [])

  const filtered = useMemo(() => {
    return vulns.filter(v => {
      if (filterSeverity !== 'ALL' && v.severity !== filterSeverity) return false
      if (filterStatus   !== 'ALL' && v.status   !== filterStatus)   return false
      return true
    })
  }, [vulns, filterSeverity, filterStatus])

  function openEdit(v) {
    setEditTarget(v)
    setForm({
      title:       v.title,
      description: v.description ?? '',
      severity:    v.severity,
      status:      v.status,
      cvssScore:   v.cvssScore?.toString() ?? '',
    })
    setFormError(null)
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleUpdate(e) {
    e.preventDefault()
    if (!form.title.trim()) { setFormError('Title is required'); return }
    setSubmitting(true)
    setFormError(null)
    try {
      const { data } = await api.put(`/api/vulnerabilities/${editTarget.id}`, form)
      setVulns(vs => vs.map(v => v.id === data.id ? { ...v, ...data } : v))
      setEditTarget(null)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to update vulnerability')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(v) {
    if (!confirm(`Delete "${v.title}"? This cannot be undone.`)) return
    try {
      await api.delete(`/api/vulnerabilities/${v.id}`)
      setVulns(vs => vs.filter(x => x.id !== v.id))
    } catch {
      alert('Failed to delete vulnerability')
    }
  }

  return (
    <div className="space-y-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800" style={{ fontFamily: "'Syne', sans-serif" }}>
            Vulnerabilities
          </h2>
          {!loading && (
            <p className="text-sm text-slate-400 mt-0.5">{filtered.length} of {vulns.length} shown</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <FilterSelect value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)}>
            <option value="ALL">All Severities</option>
            {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
          </FilterSelect>
          <FilterSelect value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="ALL">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </FilterSelect>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-sm text-slate-400">Loading...</div>
      ) : error ? (
        <div className="flex items-center justify-center py-16 text-sm text-red-500">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center py-16">
          <ShieldAlert size={32} className="text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">
            {vulns.length === 0 ? 'No vulnerabilities recorded yet.' : 'No results match the selected filters.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Title', 'Project', 'Severity', 'Status', 'CVSS Score', 'Date', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(v => (
                <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3.5 text-sm font-medium text-slate-800 max-w-[200px] truncate">
                    {v.title}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => navigate(`/projects/${v.project.id}`)}
                      className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
                    >
                      {v.project.name}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <Chip label={v.severity} classMap={SEVERITY_CLASS} />
                  </td>
                  <td className="px-4 py-3.5">
                    <Chip label={v.status} classMap={STATUS_CLASS} />
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">
                    {v.cvssScore?.toFixed(1) ?? '—'}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                    {new Date(v.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(v)}
                        className="p-1.5 rounded text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      {user?.role === 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(v)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit dialog */}
      <Dialog open={!!editTarget} onOpenChange={open => { if (!open) setEditTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Edit Vulnerability</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4 pt-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            <div>
              <label htmlFor="edit-title" className="block text-sm font-medium text-slate-700 mb-1.5">Title *</label>
              <input id="edit-title" name="title" value={form.title} onChange={handleChange} className="auth-input" />
            </div>
            <div>
              <label htmlFor="edit-desc" className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <input id="edit-desc" name="description" value={form.description} onChange={handleChange} placeholder="Optional" className="auth-input" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="edit-severity" className="block text-sm font-medium text-slate-700 mb-1.5">Severity</label>
                <select id="edit-severity" name="severity" value={form.severity} onChange={handleChange} className="auth-select">
                  {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="edit-status" className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                <select id="edit-status" name="status" value={form.status} onChange={handleChange} className="auth-select">
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="edit-cvss" className="block text-sm font-medium text-slate-700 mb-1.5">CVSS Score (0–10)</label>
              <input id="edit-cvss" name="cvssScore" type="number" min="0" max="10" step="0.1"
                value={form.cvssScore} onChange={handleChange} placeholder="Optional" className="auth-input" />
            </div>
            {formError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</p>
            )}
            <DialogFooter className="pt-1">
              <button type="button" onClick={() => setEditTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={submitting}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
