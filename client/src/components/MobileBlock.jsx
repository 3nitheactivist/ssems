import { Shield, Monitor } from 'lucide-react'

const DARK   = '#0f1623'
const ACCENT = '#3b82f6'

export default function MobileBlock() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: DARK,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Dot grid texture */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.09) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }} />

      {/* Top accent glow */}
      <div style={{
        position: 'absolute', top: '-20%', right: '-15%', pointerEvents: 'none',
        width: 480, height: 480,
        background: `radial-gradient(circle, ${ACCENT}1f 0%, transparent 68%)`,
      }} />

      {/* Bottom glow */}
      <div style={{
        position: 'absolute', bottom: '-15%', left: '-10%', pointerEvents: 'none',
        width: 360, height: 360,
        background: `radial-gradient(circle, ${ACCENT}12 0%, transparent 68%)`,
      }} />

      {/* Content card */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 380,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center',
        background: 'rgba(255,255,255,0.035)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 18,
        padding: '44px 32px',
      }}>

        {/* SSEMS logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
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

        {/* Monitor icon */}
        <div style={{
          width: 72, height: 72, borderRadius: 20,
          background: `${ACCENT}18`,
          border: `1.5px solid ${ACCENT}35`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 28,
          boxShadow: `0 0 32px ${ACCENT}20`,
        }}>
          <Monitor size={34} color={ACCENT} strokeWidth={1.5} />
        </div>

        {/* Heading */}
        <h1 style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 26, fontWeight: 800, color: '#fff',
          letterSpacing: '-0.01em', marginBottom: 16,
          lineHeight: 1.2,
        }}>
          Desktop Required
        </h1>

        {/* Message */}
        <p style={{
          fontSize: 14, color: 'rgba(255,255,255,0.50)',
          lineHeight: 1.75, maxWidth: 290,
        }}>
          SSEMS is optimized for desktop use only. Please access this application from a desktop or laptop computer for the best experience.
        </p>

        {/* Divider */}
        <div style={{
          width: 48, height: 2,
          background: `linear-gradient(90deg, transparent, ${ACCENT}55, transparent)`,
          borderRadius: 2, marginTop: 32,
        }} />
      </div>
    </div>
  )
}
