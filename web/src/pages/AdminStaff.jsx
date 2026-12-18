import { useEffect, useState } from 'react'
import { Link, Navigate, useOutletContext } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { useI18n } from '../i18n.jsx'

// Вызов серверной функции управления аккаунтами (только для администратора)
async function callAdmin(body) {
  const { data, error } = await supabase.functions.invoke('admin-users', { body })
  if (error) {
    let text = 'Ошибка сервера'
    try {
      const j = await error.context.json()
      if (j.error) text = j.error
    } catch (e) { /* ответ без JSON */ }
    throw new Error(text)
  }
  return data
}

// msg: { type, key } — текст из переводов, или { type, server } — ответ сервера
function Alert({ msg }) {
  const { t, serverError } = useI18n()
  if (!msg) return null
  const text = msg.key ? t(msg.key) : serverError(msg.server)
  return <div className={'alert ' + (msg.type === 'ok' ? 'ok' : 'error')}>{text}</div>
}

function SrvText({ text }) {
  const { serverError } = useI18n()
  return <>{serverError(text)}</>
}

// ---------- Должности ----------

function PositionRow({ row, users, onSaved }) {
  const { t, pos } = useI18n()
  const [editing, setEditing] = useState(false)
  const [f, setF] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  const account = users.find((u) => u.id === row.user_id)

  function startEdit() {
    setF({
      position: row.position,
      full_name: row.full_name ?? '',
      user_id: row.user_id ?? '',
      telegram_chat_id: row.telegram_chat_id ?? '',
      is_active: row.is_active,
      is_recipient: row.is_recipient,
    })
    setMsg(null)
    setEditing(true)
  }

  const set = (key) => (e) =>
    setF({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function save(e) {
    e.preventDefault()
    setMsg(null)
    const chat = String(f.telegram_chat_id).trim()
    if (!f.position.trim()) return setMsg({ type: 'error', key: 'staff.errPosName' })
    if (chat && !/^-?\d+$/.test(chat)) return setMsg({ type: 'error', key: 'staff.errChat' })

    const patch = {
      position: f.position.trim(),
      full_name: f.full_name.trim() || null,
      telegram_chat_id: chat ? Number(chat) : null,
    }
    // Строку администратора не отвязываем и не скрываем, чтобы не потерять доступ
    if (!row.is_admin) {
      patch.user_id = f.user_id || null
      patch.is_active = f.is_active
      patch.is_recipient = f.is_recipient
    }

    setBusy(true)
    const { error } = await supabase.from('staff').update(patch).eq('id', row.id)
    setBusy(false)
    if (error) {
      return setMsg({
        type: 'error',
        key: error.code === '23505' ? 'staff.errDup' : 'msg.saveFail',
      })
    }
    setEditing(false)
    onSaved()
  }

  return (
    <div className={'row' + (editing ? ' row-open' : '') + (row.is_active ? '' : ' row-off')}>
      <div className="row-head">
        <div className="row-main">
          <div className="row-title">{pos(row.position)}</div>
          <div className="row-sub">
            {row.full_name || <span className="muted">{t('staff.noName')}</span>}
          </div>
          <div className="row-sub">
            {account ? account.email : <span className="warn-text">{t('staff.noAccount')}</span>}
          </div>
          <div className="tags">
            {row.is_admin && <span className="tag tag-green">{t('staff.tagAdmin')}</span>}
            {row.telegram_chat_id
              ? <span className="tag tag-green">{t('staff.tagTg')}</span>
              : <span className="tag">{t('staff.tagNoTg')}</span>}
            {!row.is_admin && !row.is_recipient && <span className="tag">{t('staff.tagHidden')}</span>}
            {!row.is_active && <span className="tag tag-red">{t('staff.tagOff')}</span>}
          </div>
        </div>
        {!editing && (
          <button className="btn small secondary" onClick={startEdit}>{t('staff.edit')}</button>
        )}
      </div>

      {editing && (
        <form className="form row-form" onSubmit={save}>
          <div className="grid-2">
            <label>
              {t('staff.fPosition')}
              <input value={f.position} onChange={set('position')} />
            </label>
            <label>
              {t('staff.fName')}
              <input value={f.full_name} onChange={set('full_name')} placeholder="Иванова А. Б." />
            </label>
            <label>
              {t('staff.fAccount')}
              <select value={f.user_id} onChange={set('user_id')} disabled={row.is_admin}>
                <option value="">{t('staff.fNotLinked')}</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.email}</option>
                ))}
              </select>
            </label>
            <label>
              {t('staff.fChat')}
              <input value={f.telegram_chat_id} onChange={set('telegram_chat_id')} placeholder={t('staff.fChatPh')} inputMode="numeric" />
            </label>
          </div>
          {!row.is_admin && (
            <div className="checks">
              <label className="check">
                <input type="checkbox" checked={f.is_recipient} onChange={set('is_recipient')} />
                <span>{t('staff.fVisible')}</span>
              </label>
              <label className="check">
                <input type="checkbox" checked={f.is_active} onChange={set('is_active')} />
                <span>{t('staff.fActive')}</span>
              </label>
            </div>
          )}
          <Alert msg={msg} />
          <div className="actions">
            <button className="btn small" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
            <button type="button" className="btn small secondary" onClick={() => setEditing(false)}>{t('common.cancel')}</button>
          </div>
        </form>
      )}
    </div>
  )
}

function AddPosition({ onAdded }) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function add(e) {
    e.preventDefault()
    setMsg(null)
    if (!name.trim()) return setMsg({ type: 'error', key: 'staff.errPosName' })
    setBusy(true)
    const { error } = await supabase.from('staff').insert({ position: name.trim(), sort: 50 })
    setBusy(false)
    if (error) return setMsg({ type: 'error', key: 'staff.errAdd' })
    setName('')
    onAdded()
  }

  return (
    <form className="add-row" onSubmit={add}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('staff.addPh')} />
      <button className="btn small secondary" disabled={busy}>{t('staff.add')}</button>
      <Alert msg={msg} />
    </form>
  )
}

// ---------- Аккаунты ----------

function CreateAccount({ onCreated }) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function create(e) {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      await callAdmin({ action: 'create', email, password })
      setMsg({ type: 'ok', key: 'staff.created' })
      setEmail('')
      setPassword('')
      onCreated()
    } catch (err) {
      setMsg({ type: 'error', server: err.message })
    }
    setBusy(false)
  }

  return (
    <form className="card form" onSubmit={create}>
      <h3>{t('staff.newAccount')}</h3>
      <div className="grid-2">
        <label>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          {t('staff.pwField')}
          <input type="text" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" />
        </label>
      </div>
      <Alert msg={msg} />
      <div className="actions">
        <button className="btn small" disabled={busy}>{busy ? t('staff.creating') : t('staff.create')}</button>
      </div>
    </form>
  )
}

function AccountRow({ user }) {
  const { t, pos, date } = useI18n()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function savePassword(e) {
    e.preventDefault()
    setMsg(null)
    if (password.length < 8) return setMsg({ type: 'error', key: 'pw.short' })
    setBusy(true)
    try {
      await callAdmin({ action: 'set_password', user_id: user.id, password })
      setMsg({ type: 'ok', key: 'staff.pwChanged' })
      setPassword('')
      setOpen(false)
    } catch (err) {
      setMsg({ type: 'error', server: err.message })
    }
    setBusy(false)
  }

  return (
    <div className={'row' + (open ? ' row-open' : '')}>
      <div className="row-head">
        <div className="row-main">
          <div className="row-title">{user.email}</div>
          <div className="row-sub">
            {user.position ? pos(user.position) : <span className="warn-text">{t('staff.notLinkedPos')}</span>}
          </div>
          <div className="row-sub muted">
            {user.last_sign_in_at ? t('staff.lastLogin', { d: date(user.last_sign_in_at) }) : t('staff.neverLogged')}
          </div>
        </div>
        {!open && (
          <button className="btn small secondary" onClick={() => { setOpen(true); setMsg(null) }}>{t('staff.changePw')}</button>
        )}
      </div>
      {open && (
        <form className="add-row" onSubmit={savePassword}>
          <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('pw.new')} autoComplete="off" />
          <button className="btn small" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
          <button type="button" className="btn small secondary" onClick={() => setOpen(false)}>{t('common.cancel')}</button>
        </form>
      )}
      <Alert msg={msg} />
    </div>
  )
}

// ---------- Страница ----------

export default function AdminStaff() {
  const { t } = useI18n()
  const me = useOutletContext()
  const [tab, setTab] = useState('positions')
  const [staff, setStaff] = useState(null)
  const [users, setUsers] = useState([])
  const [error, setError] = useState(null) // { key, detail }
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!me.is_admin) return
    supabase
      .from('staff')
      .select('*')
      .order('is_admin', { ascending: false })
      .order('sort')
      .order('position')
      .then(({ data, error }) => {
        if (error) setError({ key: 'staff.loadPosErr' })
        else setStaff(data)
      })
    callAdmin({ action: 'list' })
      .then((d) => setUsers(d.users))
      .catch((e) => setError({ key: 'staff.loadAccErr', detail: e.message }))
  }, [reload, me.is_admin])

  if (!me.is_admin) return <Navigate to="/admin" replace />

  const refresh = () => setReload((n) => n + 1)
  const accounts = users.map((u) => ({
    ...u,
    position: staff?.find((s) => s.user_id === u.id)?.position,
  }))

  return (
    <>
      <Link to="/admin" className="back">{t('staff.back')}</Link>
      <h1 className="page-title">{t('staff.title')}</h1>
      <p className="muted page-lead">{t('staff.lead')}</p>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'positions'} className={'tab' + (tab === 'positions' ? ' active' : '')} onClick={() => setTab('positions')}>
          {t('staff.tabPositions')}{staff ? ' (' + staff.length + ')' : ''}
        </button>
        <button role="tab" aria-selected={tab === 'accounts'} className={'tab' + (tab === 'accounts' ? ' active' : '')} onClick={() => setTab('accounts')}>
          {t('staff.tabAccounts')}{users.length ? ' (' + users.length + ')' : ''}
        </button>
      </div>

      {error && <div className="alert error">{t(error.key)}{error.detail ? <SrvText text={error.detail} /> : null}</div>}

      {tab === 'positions' && (
        <>
          {!staff && !error && <p className="muted center">{t('common.loading')}</p>}
          <div className="rows">
            {staff?.map((row) => (
              <PositionRow key={row.id} row={row} users={users} onSaved={refresh} />
            ))}
          </div>
          <AddPosition onAdded={refresh} />
        </>
      )}

      {tab === 'accounts' && (
        <>
          <CreateAccount onCreated={refresh} />
          <div className="rows">
            {accounts.map((u) => (
              <AccountRow key={u.id} user={u} />
            ))}
          </div>
        </>
      )}
    </>
  )
}
