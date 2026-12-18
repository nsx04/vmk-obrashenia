import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { useSession } from '../useSession.js'
import { useI18n } from '../i18n.jsx'

export default function AdminLayout() {
  const { t, pos } = useI18n()
  const session = useSession()
  const [me, setMe] = useState(undefined) // undefined — загрузка, null — не привязан к должности

  useEffect(() => {
    if (!session) return
    supabase
      .from('staff')
      .select('id, position, full_name, is_admin')
      .eq('user_id', session.user.id)
      .eq('is_active', true)
      .maybeSingle()
      .then(({ data }) => setMe(data ?? null))
  }, [session])

  const logout = () => supabase.auth.signOut()

  if (session === undefined) return <p className="page muted center">{t('common.loading')}</p>
  if (!session) return <Navigate to="/admin/login" replace />
  if (me === undefined) return <p className="page muted center">{t('common.loading')}</p>

  if (me === null) {
    return (
      <div className="page narrow">
        <div className="alert error">{t('layout.noPosition')}</div>
        <button className="btn secondary" onClick={logout}>{t('common.logout')}</button>
      </div>
    )
  }

  return (
    <div>
      <header className="topbar">
        <Link to="/admin" className="brand">{t('nav.requests')}</Link>
        <div className="who">
          <span>{me.is_admin ? t('nav.admin') : pos(me.position)}</span>
          {me.is_admin && <Link to="/admin/staff" className="btn-link">{t('nav.staff')}</Link>}
          <Link to="/admin/password" className="btn-link">{t('nav.password')}</Link>
          <button className="btn-link" onClick={logout}>{t('common.logout')}</button>
        </div>
      </header>
      <main className="page wide">
        <Outlet context={me} />
      </main>
    </div>
  )
}
