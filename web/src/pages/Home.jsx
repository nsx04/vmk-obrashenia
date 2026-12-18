import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { useI18n } from '../i18n.jsx'

export default function Home() {
  const { t, pos } = useI18n()
  const [list, setList] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    supabase.rpc('list_recipients').then(({ data, error }) => {
      if (error) setError(true)
      else setList(data)
    })
  }, [])

  return (
    <div className="page">
      <header className="hero">
        <h1>{t('home.title')}</h1>
        <p>{t('home.lead')}</p>
      </header>

      {error && <div className="alert error">{t('home.loadError')}</div>}
      {!list && !error && <p className="muted center">{t('common.loading')}</p>}

      <div className="list">
        {list?.map((s) => (
          <Link key={s.id} className="list-item" to={'/send/' + s.id} state={{ position: s.position }}>
            <span>{pos(s.position)}</span>
            <span className="chevron" aria-hidden="true">›</span>
          </Link>
        ))}
      </div>

      <p className="note">🔒 {t('privacy')}</p>

      <div className="staff-entry">
        <span>{t('home.staffQ')}</span>
        <Link to="/admin/login" className="btn small secondary">{t('home.staffLogin')}</Link>
      </div>
    </div>
  )
}
