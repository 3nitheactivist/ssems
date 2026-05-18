import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { ArrowLeft, Plus, ShieldAlert } from 'lucide-react'

const SEVERITY_OPTIONS    = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const VULN_STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

const SEVERITY_BADGE = {
  CRITICAL: 'bg-red-100 text-red-700 border border-red-200',
  HIGH:     'bg-orange-100 text-orange-700 border border-orange-200',
  MEDIUM:   'bg-yellow-100 text-yellow-700 border border-yellow-200',
  LOW:      'bg-green-100 text-green-700 border border-green-200',
}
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
const VULN_STATUS_COLOR = {
  OPEN:        'text-red-600',
  IN_PROGRESS: 'text-yellow-600',
  RESOLVED:    'text-green-600',
}

const EMPTY_VULN_FORM = { title: '', description: '', severity: 'LOW', status: 'OPEN', cvssScore: '' }

function Chip({ cls, label }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  )
}

function riskColor(score) {
  if (score == null) return 'text-slate-400'
  if (score < 4) return 'text-green-600'
  if (score < 7) return 'text-yellow-600'
  return 'text-red-600'
}

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [project, setProject]       = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm]             = useState(EMPTY_VULN_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError]   = useState(null)

  function fetchProject() {
    api.get(`/api/projects/${id}`)
      .then(res => setProject(res.data))
      .catch(() => setError('Failed to load project'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchProject() }, [id])

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function openDialog() {
    setForm(EMPTY_VULN_FORM)
    setFormError(null)
    setDialogOpen(true)
  }

  async function handleAddVulnerability(e) {
    e.preventDefault()
    if (!form.title.trim()) { setFormError('Title is required'); return }
    setSubmitting(true)
    setFormError(null)
    try {
      await api.post('/api/vulnerabilities', { ...form, projectId: id })
      setDialogOpen(false)
      fetchProject()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to add vulnerability')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-slate-400"
         style={{ fontFamily: "'DM Sans', sans-serif" }}>
      Loading...
    </div>
  )
  if (error || !project) return (
    <div className="flex items-center justify-center py-24 text-sm text-red-500"
         style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {error ?? 'Project not found'}
    </div>
  )

  const latestRisk = project.riskScores?.[0]

  return (
    <div className="space-y-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate('/projects')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft size={15} />
        Back to Projects
      </button>

      {/* Project header card */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
        {/* Top row */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-800 leading-tight"
                style={{ fontFamily: "'Syne', sans-serif" }}>
              {project.name}
            </h1>
            {project.description && (
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{project.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 pt-1">
            <Chip
              cls={STATUS_BADGE[project.status] ?? 'bg-slate-100 text-slate-600 border border-slate-200'}
              label={project.status}
            />
            {latestRisk && (
              <Chip
                cls={COMPLIANCE_BADGE[latestRisk.complianceStatus] ?? 'bg-slate-100 text-slate-600 border border-slate-200'}
                label={latestRisk.complianceStatus}
              />
            )}
          </div>
        </div>

        {/* Info row */}
        <div className="grid grid-cols-3 gap-6 mt-5 pt-5 border-t border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Version</p>
            <p className="font-semibold text-slate-800">{project.version || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Risk Score</p>
            <p className={`font-semibold ${riskColor(latestRisk?.score)}`}>
              {latestRisk?.score?.toFixed(2) ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Created</p>
            <p className="font-semibold text-slate-800">
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Vulnerabilities section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-700">
            Vulnerabilities
            <span className="ml-2 text-base font-normal text-slate-400">
              ({project.vulnerabilities.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={openDialog}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            Add Vulnerability
          </button>
        </div>

        {project.vulnerabilities.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center py-14">
            <ShieldAlert size={30} className="text-slate-300 mb-3" />
            <p className="text-sm text-slate-400">No vulnerabilities found for this project.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Title', 'Severity', 'Status', 'CVSS Score', 'Date'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {project.vulnerabilities.map(v => (
                  <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5 text-sm font-medium text-slate-800 max-w-[240px] truncate">
                      {v.title}
                    </td>
                    <td className="px-4 py-3.5">
                      <Chip
                        cls={SEVERITY_BADGE[v.severity] ?? 'bg-slate-100 text-slate-600 border border-slate-200'}
                        label={v.severity}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-sm font-medium ${VULN_STATUS_COLOR[v.status] ?? 'text-slate-600'}`}>
                        {v.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {v.cvssScore?.toFixed(1) ?? '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(v.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Vulnerability dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Add Vulnerability</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddVulnerability} className="space-y-4 pt-1">
            <div>
              <label htmlFor="vuln-title" className="block text-sm font-medium text-slate-700 mb-1.5">
                Title *
              </label>
              <input
                id="vuln-title" name="title"
                value={form.title} onChange={handleChange}
                placeholder="SQL Injection in login form"
                className="auth-input"
              />
            </div>
            <div>
              <label htmlFor="vuln-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                id="vuln-desc" name="description"
                value={form.description} onChange={handleChange}
                placeholder="Optional details about this vulnerability"
                rows={3}
                className="auth-input resize-none"
                style={{ height: 'auto', paddingTop: '10px', paddingBottom: '10px' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="vuln-severity" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Severity
                </label>
                <select id="vuln-severity" name="severity" value={form.severity} onChange={handleChange} className="auth-select">
                  {SEVERITY_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="vuln-status" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Status
                </label>
                <select id="vuln-status" name="status" value={form.status} onChange={handleChange} className="auth-select">
                  {VULN_STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="vuln-cvss" className="block text-sm font-medium text-slate-700 mb-1.5">
                CVSS Score (0–10)
              </label>
              <input
                id="vuln-cvss" name="cvssScore"
                type="number" min="0" max="10" step="0.1"
                value={form.cvssScore} onChange={handleChange}
                placeholder="Optional"
                className="auth-input"
              />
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
                {submitting ? 'Adding...' : 'Add'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
