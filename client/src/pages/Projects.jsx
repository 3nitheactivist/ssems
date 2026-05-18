import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import { useAuth } from '../context/AuthContext'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Eye, Trash2, Plus, FolderCode } from 'lucide-react'

const STATUS_OPTIONS = ['ACTIVE', 'INACTIVE', 'ARCHIVED']

const STATUS_BADGE = {
  ACTIVE:   'bg-green-50 text-green-700 border border-green-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border border-slate-200',
  ARCHIVED: 'bg-orange-50 text-orange-600 border border-orange-200',
}
const COMPLIANCE_BADGE = {
  PASS:    'bg-green-50 text-green-700 border border-green-200',
  FAIL:    'bg-red-50 text-red-600 border border-red-200',
  WARNING: 'bg-yellow-50 text-yellow-600 border border-yellow-200',
}

const EMPTY_FORM = { name: '', description: '', version: '', status: 'ACTIVE' }

function Chip({ cls, label }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  )
}

function riskColor(scoreStr) {
  if (scoreStr === '—') return 'text-slate-400'
  const n = parseFloat(scoreStr)
  if (n < 4) return 'text-green-600 font-semibold'
  if (n < 7) return 'text-yellow-600 font-semibold'
  return 'text-red-600 font-semibold'
}

export default function Projects() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [projects, setProjects]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm]             = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError]   = useState(null)

  function fetchProjects() {
    api.get('/api/projects')
      .then(res => setProjects(res.data))
      .catch(() => setError('Failed to load projects'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchProjects() }, [])

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function openDialog() {
    setForm(EMPTY_FORM)
    setFormError(null)
    setDialogOpen(true)
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!form.name.trim()) { setFormError('Name is required'); return }
    setSubmitting(true)
    setFormError(null)
    try {
      const { data } = await api.post('/api/projects', form)
      setProjects(ps => [data, ...ps])
      setDialogOpen(false)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create project')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this project and all its data? This cannot be undone.')) return
    try {
      await api.delete(`/api/projects/${id}`)
      setProjects(ps => ps.filter(p => p.id !== id))
    } catch {
      alert('Failed to delete project')
    }
  }

  const latestRisk   = p => p.riskScores?.[0]
  const complianceOf = p => latestRisk(p)?.complianceStatus ?? '—'
  const riskScoreOf  = p => latestRisk(p)?.score?.toFixed(1) ?? '—'

  return (
    <div className="space-y-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800"
            style={{ fontFamily: "'Syne', sans-serif" }}>
          All Projects
        </h2>
        <button
          type="button"
          onClick={openDialog}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Add Project
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-sm text-slate-400">Loading...</div>
      ) : error ? (
        <div className="flex items-center justify-center py-16 text-sm text-red-500">{error}</div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center py-16">
          <FolderCode size={32} className="text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">No projects yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Name', 'Version', 'Status', 'Vulnerabilities', 'Risk Score', 'Compliance', 'Created', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3.5 text-sm font-medium text-slate-800 max-w-[200px] truncate">
                    {p.name}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-500">
                    {p.version || '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <Chip cls={STATUS_BADGE[p.status] ?? 'bg-slate-100 text-slate-600 border border-slate-200'} label={p.status} />
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">
                    {p._count?.vulnerabilities ?? 0}
                  </td>
                  <td className={`px-4 py-3.5 text-sm ${riskColor(riskScoreOf(p))}`}>
                    {riskScoreOf(p)}
                  </td>
                  <td className="px-4 py-3.5">
                    {complianceOf(p) === '—' ? (
                      <span className="text-sm text-slate-400">—</span>
                    ) : (
                      <Chip cls={COMPLIANCE_BADGE[complianceOf(p)] ?? 'bg-slate-100 text-slate-600 border border-slate-200'} label={complianceOf(p)} />
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => navigate(`/projects/${p.id}`)}
                        className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors px-2 py-1 rounded hover:bg-blue-50"
                      >
                        <Eye size={14} />
                        View
                      </button>
                      {user?.role === 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={15} />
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

      {/* Add Project dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Add Project</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-1">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
                Name *
              </label>
              <input
                id="name" name="name"
                value={form.name} onChange={handleChange}
                placeholder="My App v2"
                className="auth-input"
              />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1.5">
                Description
              </label>
              <input
                id="description" name="description"
                value={form.description} onChange={handleChange}
                placeholder="Optional"
                className="auth-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="version" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Version
                </label>
                <input
                  id="version" name="version"
                  value={form.version} onChange={handleChange}
                  placeholder="1.0.0"
                  className="auth-input"
                />
              </div>
              <div>
                <label htmlFor="proj-status" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Status
                </label>
                <select id="proj-status" name="status" value={form.status} onChange={handleChange} className="auth-select">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            {formError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {formError}
              </p>
            )}
            <DialogFooter className="pt-1">
              <button type="button" onClick={() => setDialogOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={submitting}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
                {submitting ? 'Creating...' : 'Create'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
