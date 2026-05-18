import { useEffect, useState } from 'react'
import api from '../utils/axios'
import { useAuth } from '../context/AuthContext'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Trash2, ShieldCheck, Users as UsersIcon } from 'lucide-react'

const ROLE_CLASS = {
  ADMIN:   'bg-purple-100 text-purple-700 border border-purple-200',
  ANALYST: 'bg-blue-100 text-blue-700 border border-blue-200',
}

function RoleBadge({ role }) {
  const cls = ROLE_CLASS[role] ?? 'bg-slate-100 text-slate-600 border border-slate-200'
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {role}
    </span>
  )
}

export default function Users() {
  const { user: currentUser } = useAuth()

  const [users, setUsers]               = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)

  const [roleTarget, setRoleTarget]     = useState(null)
  const [selectedRole, setSelectedRole] = useState('')
  const [submitting, setSubmitting]     = useState(false)
  const [roleError, setRoleError]       = useState(null)

  function fetchUsers() {
    api.get('/api/users')
      .then(res => setUsers(res.data))
      .catch(() => setError('Failed to load users'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchUsers() }, [])

  function openRoleDialog(u) {
    setRoleTarget(u)
    setSelectedRole(u.role)
    setRoleError(null)
  }

  async function handleRoleUpdate(e) {
    e.preventDefault()
    if (selectedRole === roleTarget.role) { setRoleTarget(null); return }
    setSubmitting(true)
    setRoleError(null)
    try {
      const { data } = await api.put(`/api/users/${roleTarget.id}/role`, { role: selectedRole })
      setUsers(us => us.map(u => u.id === data.id ? { ...u, role: data.role } : u))
      setRoleTarget(null)
    } catch (err) {
      setRoleError(err.response?.data?.error || 'Failed to update role')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(u) {
    if (!confirm(`Delete user "${u.name}" (${u.email})? This cannot be undone.`)) return
    try {
      await api.delete(`/api/users/${u.id}`)
      setUsers(us => us.filter(x => x.id !== u.id))
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete user')
    }
  }

  return (
    <div className="space-y-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800" style={{ fontFamily: "'Syne', sans-serif" }}>
            Users
          </h2>
          {!loading && (
            <p className="text-sm text-slate-400 mt-0.5">{users.length} total</p>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-sm text-slate-400">Loading...</div>
      ) : error ? (
        <div className="flex items-center justify-center py-16 text-sm text-red-500">{error}</div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center py-16">
          <UsersIcon size={32} className="text-slate-300 mb-3" />
          <p className="text-sm text-slate-400">No users found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Name', 'Email', 'Role', 'Reports', 'Joined', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-semibold text-slate-500">
                          {u.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {u.name}
                          {u.id === currentUser?.id && (
                            <span className="ml-1.5 text-xs font-normal text-slate-400">(you)</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-500 max-w-[200px] truncate">
                    {u.email}
                  </td>
                  <td className="px-4 py-3.5">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">
                    {u._count?.reports ?? 0}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openRoleDialog(u)}
                        disabled={u.id === currentUser?.id}
                        title={u.id === currentUser?.id ? 'Cannot change your own role' : 'Change role'}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ShieldCheck size={13} />
                        Role
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        disabled={u.id === currentUser?.id}
                        title={u.id === currentUser?.id ? 'Cannot delete your own account' : 'Delete user'}
                        className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Change Role Dialog */}
      <Dialog open={!!roleTarget} onOpenChange={open => { if (!open) setRoleTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Change Role</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRoleUpdate} className="space-y-4 pt-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            <p className="text-sm text-slate-500">
              Updating role for{' '}
              <span className="font-semibold text-slate-800">{roleTarget?.name}</span>
            </p>
            <div>
              <label htmlFor="role-select" className="block text-sm font-medium text-slate-700 mb-1.5">
                New Role
              </label>
              <select
                id="role-select"
                value={selectedRole}
                onChange={e => setSelectedRole(e.target.value)}
                className="auth-select"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="ANALYST">ANALYST</option>
              </select>
            </div>
            {roleError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {roleError}
              </p>
            )}
            <DialogFooter className="pt-1">
              <button
                type="button"
                onClick={() => setRoleTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
