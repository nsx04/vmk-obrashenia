import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { useI18n } from '../i18n.jsx'

const FILTERS = ['active', 'new', 'in_progress', 'answered', 'closed', 'spam', 'all']

export default function AdminList() {
  const { t, pos, cat, date } = useI18n()
  const me = useOutletContext()
  const [filter, setFilter] = useState('active')
  const [items, setItems] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    setItems(null)
    // RLS в базе сама отдаёт сотруднику только его обращения, администратору — все
    let q = supabase
      .from('messages')
      .select('id, number, created_at, category, status, phone, text, staff(position)')
      .order('created_at', { ascending: false })
      .limit(300)

    if (filter === 'active') q = q.in('status', ['new', 'in_progress'])
    else if (filter !== 'all') q = q.eq('status', filter)

    q.then(({ data, error }) => {
      if (error) setError(true)
      else setItems(data)
    })
  }, [filter])

  const filterLabel = (f) => (f === 'active' || f === 'all' ? t('filter.' + f) : t('status.' + f))

  return (
    <>
      <div className="filters">
        {FILTERS.map((key) => (
          <button key={key} className={'chip ' + (filter === key ? 'active' : '')} onClick={() => setFilter(key)}>
            {filterLabel(key)}
          </button>
        ))}
      </div>

      {error && <div className="alert error">{t('list.loadError')}</div>}
      {!items && !error && <p className="muted center">{t('common.loading')}</p>}
      {items?.length === 0 && <p className="muted center">{t('list.empty')}</p>}

      <div className="msg-list">
        {items?.map((m) => (
          <Link key={m.id} to={'/admin/m/' + m.id} className="msg-item">
            <div className="msg-top">
              <b>№{m.number}</b>
              <span className={'badge ' + m.status}>{t('status.' + m.status)}</span>
            </div>
            <div className="msg-meta">
              {date(m.created_at)} · {cat(m.category)}
              {me.is_admin && <> · <i>{pos(m.staff?.position)}</i></>}
            </div>
            <div className="msg-preview">{m.text.length > 140 ? m.text.slice(0, 140) + '…' : m.text}</div>
            {m.phone && <div className="msg-phone">📞 {m.phone}</div>}
          </Link>
        ))}
      </div>
    </>
  )
}
