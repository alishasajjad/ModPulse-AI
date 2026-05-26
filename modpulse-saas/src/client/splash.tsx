import { useState } from 'react'
import { context } from '@devvit/web/client'

export default function Splash(props: { onEnterDashboard?: () => void }) {
  const [busy, setBusy] = useState(false)

  const username = context?.username ? String(context.username) : null

  const onEnterDashboard = async () => {
    if (busy) return
    setBusy(true)

    setTimeout(() => {
      try {
        props.onEnterDashboard?.()
      } catch {
        // No-op
      }
    }, 150)
  }

  return (
    <div
      style={{
        minHeight: '100%',
        padding: 18,
        background:
          'radial-gradient(900px circle at 15% 10%, rgba(255,69,0,0.18), transparent 55%), radial-gradient(700px circle at 85% 20%, rgba(255,87,34,0.10), transparent 45%), #070A12',
        color: '#E5E7EB',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 520,
          borderRadius: 16,
          border: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(255,255,255,0.04)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
          padding: 22,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 12px',
            borderRadius: 999,
            border: '1px solid rgba(255,69,0,0.22)',
            background: 'rgba(255,69,0,0.08)',
            color: '#FF5722',
            fontWeight: 700,
            letterSpacing: 0.2,
            marginBottom: 14,
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 999, background: '#FF4500' }} />
          ModPulse AI
        </div>

        <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.1, color: '#FFFFFF' }}>
          ModPulse AI
        </h1>
        <p style={{ margin: '10px 0 18px', fontSize: 14.5, color: 'rgba(229,231,235,0.88)' }}>
          AI-powered Reddit Moderation System
        </p>

        <button
          type="button"
          onClick={onEnterDashboard}
          disabled={busy}
          style={{
            width: '100%',
            border: 0,
            borderRadius: 14,
            padding: '12px 14px',
            cursor: busy ? 'not-allowed' : 'pointer',
            fontWeight: 800,
            fontSize: 14,
            color: '#0B0F19',
            background: busy
              ? 'linear-gradient(90deg, rgba(255,69,0,0.65), rgba(255,87,34,0.55))'
              : 'linear-gradient(90deg, #FF4500 0%, #FF5722 45%, #CC3700 100%)',
            boxShadow: busy ? 'none' : '0 16px 30px rgba(255,69,0,0.20)',
            transition: 'transform 120ms ease, box-shadow 160ms ease',
          }}
          aria-label="Enter dashboard"
        >
          {busy ? 'Entering…' : 'Enter Dashboard'}
        </button>

        <div style={{ marginTop: 14, fontSize: 12.5, color: 'rgba(229,231,235,0.72)' }}>
          {username ? `Signed in as ${username}` : 'Secure moderation console'}
        </div>

        <div
          style={{
            marginTop: 18,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: 12,
            fontSize: 12.5,
            color: 'rgba(229,231,235,0.70)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span>Hugging Face Toxic-BERT</span>
          <span>No Perspective API dependency</span>
        </div>
      </div>
    </div>
  )
}