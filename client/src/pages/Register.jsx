import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../utils/axios'
import { Shield, Activity, FileText, AlertTriangle } from 'lucide-react'

const DARK   = '#0f1623'
const ACCENT = '#3b82f6'

const features = [
  { Icon: Activity,      label: 'Real-time Monitoring',    desc: 'Live threat detection & alerting' },
  { Icon: AlertTriangle, label: 'Vulnerability Detection', desc: 'CVE scanning & CVSS risk scoring' },
  { Icon: FileText,      label: 'Compliance Reports',      desc: 'Automated audit documentation' },
]

export default function Register() {
  const navigate = useNavigate()

  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'ANALYST' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/api/auth/register', form)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Left dark panel ── */}
      <div
        className="hidden lg:flex flex-col"
        style={{ background: DARK, position: 'relative', overflow: 'hidden', padding: '48px' }}
      >
        {/* Dot grid texture */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.09) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }} />
        {/* Accent glow */}
        <div style={{
          position: 'absolute', top: '-15%', right: '-10%', pointerEvents: 'none',
          width: 520, height: 520,
          background: `radial-gradient(circle, ${ACCENT}1f 0%, transparent 68%)`,
        }} />
        {/* Bottom glow */}
        <div style={{
          position: 'absolute', bottom: '-10%', left: '-5%', pointerEvents: 'none',
          width: 360, height: 360,
          background: `radial-gradient(circle, ${ACCENT}12 0%, transparent 68%)`,
        }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, background: ACCENT, borderRadius: 9,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 20px ${ACCENT}55`,
          }}>
            <Shield size={20} color="#fff" />
          </div>
          <span style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: '0.04em',
          }}>
            SSEMS
          </span>
        </div>

        {/* Headline + tagline */}
        <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 44, fontWeight: 800, color: '#fff',
            lineHeight: 1.12, marginBottom: 20,
            letterSpacing: '-0.01em',
          }}>
            Secure.<br />Evaluate.<br />Protect.
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.50)', lineHeight: 1.75, maxWidth: 310 }}>
            Enterprise-grade software security evaluation and vulnerability management — built for modern security teams.
          </p>
        </div>

        {/* Feature cards */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {features.map(({ Icon, label, desc }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              background: 'rgba(255,255,255,0.045)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10, padding: '13px 16px',
            }}>
              <div style={{
                width: 34, height: 34, borderRadius: 8,
                background: `${ACCENT}20`,
                border: `1px solid ${ACCENT}33`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Icon size={15} color={ACCENT} />
              </div>
              <div>
                <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, letterSpacing: '0.01em' }}>{label}</div>
                <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: 12, marginTop: 2 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div
        className="flex items-center justify-center"
        style={{ background: '#ffffff', padding: '48px 32px', minHeight: '100vh' }}
      >
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-10">
            <div style={{ width: 34, height: 34, background: DARK, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={18} color="#fff" />
            </div>
            <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: DARK }}>SSEMS</span>
          </div>

          {/* Heading */}
          <div className="auth-fade-up" style={{ animationDelay: '0.05s', marginBottom: 32 }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 700, color: '#111827', marginBottom: 6, letterSpacing: '-0.01em' }}>
              Create an account
            </h2>
            <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.5 }}>
              Join SSEMS to start evaluating software security
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Full name */}
            <div className="auth-fade-up" style={{ animationDelay: '0.10s', marginBottom: 16 }}>
              <label htmlFor="name" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Jane Smith"
                value={form.name}
                onChange={handleChange}
                required
                className="auth-input"
              />
            </div>

            {/* Email */}
            <div className="auth-fade-up" style={{ animationDelay: '0.15s', marginBottom: 16 }}>
              <label htmlFor="email" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
                className="auth-input"
              />
            </div>

            {/* Password */}
            <div className="auth-fade-up" style={{ animationDelay: '0.20s', marginBottom: 16 }}>
              <label htmlFor="password" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
                className="auth-input"
              />
            </div>

            {/* Role */}
            <div className="auth-fade-up" style={{ animationDelay: '0.25s', marginBottom: 24 }}>
              <label htmlFor="role" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                Role
              </label>
              <select
                id="role"
                name="role"
                value={form.role}
                onChange={handleChange}
                className="auth-select"
              >
                <option value="ANALYST">Analyst</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecaca',
                borderRadius: 8, padding: '10px 14px', marginBottom: 18,
                color: '#b91c1c', fontSize: 13, lineHeight: 1.5,
              }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <div className="auth-fade-up" style={{ animationDelay: '0.30s' }}>
              <button type="submit" disabled={loading} className="auth-btn">
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </div>
          </form>

          {/* Footer */}
          <p className="auth-fade-up" style={{ animationDelay: '0.35s', marginTop: 20, textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: ACCENT, fontWeight: 600, textDecoration: 'none' }}
              onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline' }}
              onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none' }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
