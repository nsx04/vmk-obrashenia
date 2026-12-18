import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { useSession } from '../useSession.js'
import { useI18n } from '../i18n.jsx'

export default function AdminPassword() {
  const { t } = useI18n()
  const session = useSession()
  const navigate = useNavigate()
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (session === undefined) return <p className="page muted center">{t('common.loading')}</p>
  if (!session) return <Navigate to="/admin/login" replace />

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (p1.length < 8) return setError(t('pw.short'))
    if (p1 !== p2) return setError(t('pw.mismatch'))
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: p1 })
    setBusy(false)
    if (error) return setError(t('pw.fail'))
    navigate('/admin')
  }

  return (
    <div className="page narrow">
      <Link to="/admin" className="back">{t('common.back')}</Link>
      <div className="card">
        <h2>{t('pw.title')}</h2>
        <p className="muted small">{session.user.email}</p>
        <form onSubmit={submit} className="form">
          <label>
            {t('pw.new')}
            <input type="password" required value={p1} onChange={(e) => setP1(e.target.value)} autoComplete="new-password" />
          </label>
          <label>
            {t('pw.repeat')}
            <input type="password" required value={p2} onChange={(e) => setP2(e.target.value)} autoComplete="new-password" />
          </label>
          {error && <div className="alert error">{error}</div>}
          <button className="btn" disabled={busy}>{busy ? t('common.saving') : t('pw.save')}</button>
        </form>
      </div>
    </div>
  )
}
