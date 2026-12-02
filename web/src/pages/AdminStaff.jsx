import { useEffect, useState } from 'react'
import { Link, Navigate, useOutletContext } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { formatDate } from './AdminList.jsx'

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

function Alert({ msg }) {
  if (!msg) return null
  return <div className={'alert ' + (msg.type === 'ok' ? 'ok' : 'error')}>{msg.text}</div>
}

// ---------- Должности ----------

function PositionRow({ row, users, onSaved }) {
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
    if (!f.position.trim()) return setMsg({ type: 'error', text: 'Укажите название должности.' })
    if (chat && !/^-?\d+$/.test(chat)) return setMsg({ type: 'error', text: 'Chat id состоит только из цифр.' })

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
        text: error.code === '23505' ? 'Этот аккаунт уже привязан к другой должности.' : 'Не удалось сохранить.',
      })
    }
    setEditing(false)
    onSaved()
  }

  return (
    <div className={'row' + (editing ? ' row-open' : '') + (row.is_active ? '' : ' row-off')}>
      <div className="row-head">
        <div className="row-main">
          <div className="row-title">{row.position}</div>
          <div className="row-sub">
            {row.full_name || <span className="muted">ФИО не указано</span>}
          </div>
          <div className="row-sub">
            {account ? account.email : <span className="warn-text">Аккаунт не привязан — обращения некому читать</span>}
          </div>
          <div className="tags">
            {row.is_admin && <span className="tag tag-green">Администратор</span>}
            {row.telegram_chat_id
              ? <span className="tag tag-green">Уведомления в Telegram</span>
              : <span className="tag">Без уведомлений</span>}
            {!row.is_admin && !row.is_recipient && <span className="tag">Скрыта от студентов</span>}
            {!row.is_active && <span className="tag tag-red">Отключена</span>}
          </div>
        </div>
        {!editing && (
          <button className="btn small secondary" onClick={startEdit}>Изменить</button>
        )}
      </div>

      {editing && (
        <form className="form row-form" onSubmit={save}>
          <div className="grid-2">
            <label>
              Должность
              <input value={f.position} onChange={set('position')} />
            </label>
            <label>
              ФИО сотрудника
              <input value={f.full_name} onChange={set('full_name')} placeholder="Иванова А. Б." />
            </label>
            <label>
              Аккаунт для входа
              <select value={f.user_id} onChange={set('user_id')} disabled={row.is_admin}>
                <option value="">Не привязан</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.email}</option>
                ))}
              </select>
            </label>
            <label>
              Telegram chat id
              <input value={f.telegram_chat_id} onChange={set('telegram_chat_id')} placeholder="Число от бота после /start" inputMode="numeric" />
            </label>
          </div>
          {!row.is_admin && (
            <div className="checks">
              <label className="check">
                <input type="checkbox" checked={f.is_recipient} onChange={set('is_recipient')} />
                <span>Показывать студентам в списке адресатов</span>
              </label>
              <label className="check">
                <input type="checkbox" checked={f.is_active} onChange={set('is_active')} />
                <span>Должность активна (если выключить, сотрудник не сможет войти)</span>
              </label>
            </div>
          )}
          <Alert msg={msg} />
          <div className="actions">
            <button className="btn small" disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить'}</button>
            <button type="button" className="btn small secondary" onClick={() => setEditing(false)}>Отмена</button>
          </div>
        </form>
      )}
    </div>
  )
}

function AddPosition({ onAdded }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function add(e) {
    e.preventDefault()
    setMsg(null)
    if (!name.trim()) return setMsg({ type: 'error', text: 'Введите название должности.' })
    setBusy(true)
    const { error } = await supabase.from('staff').insert({ position: name.trim(), sort: 50 })
    setBusy(false)
    if (error) return setMsg({ type: 'error', text: 'Не удалось добавить должность.' })
    setName('')
    onAdded()
  }

  return (
    <form className="add-row" onSubmit={add}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Новая должность, например «Куратор»" />
      <button className="btn small secondary" disabled={busy}>Добавить</button>
      <Alert msg={msg} />
    </form>
  )
}

// ---------- Аккаунты ----------

function CreateAccount({ onCreated }) {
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
      setMsg({ type: 'ok', text: 'Аккаунт создан. Привяжите его к должности на вкладке «Должности».' })
      setEmail('')
      setPassword('')
      onCreated()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
    setBusy(false)
  }

  return (
    <form className="card form" onSubmit={create}>
      <h3>Новый аккаунт</h3>
      <div className="grid-2">
        <label>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Пароль (от 8 символов)
          <input type="text" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" />
        </label>
      </div>
      <Alert msg={msg} />
      <div className="actions">
        <button className="btn small" disabled={busy}>{busy ? 'Создание…' : 'Создать аккаунт'}</button>
      </div>
    </form>
  )
}

function AccountRow({ user }) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function savePassword(e) {
    e.preventDefault()
    setMsg(null)
    if (password.length < 8) return setMsg({ type: 'error', text: 'Пароль должен быть не короче 8 символов.' })
    setBusy(true)
    try {
      await callAdmin({ action: 'set_password', user_id: user.id, password })
      setMsg({ type: 'ok', text: 'Пароль изменён. Сообщите его сотруднику.' })
      setPassword('')
      setOpen(false)
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
    setBusy(false)
  }

  return (
    <div className={'row' + (open ? ' row-open' : '')}>
      <div className="row-head">
        <div className="row-main">
          <div className="row-title">{user.email}</div>
          <div className="row-sub">
            {user.position || <span className="warn-text">Не привязан к должности</span>}
          </div>
          <div className="row-sub muted">
            {user.last_sign_in_at ? 'Последний вход ' + formatDate(user.last_sign_in_at) : 'Ещё не входил'}
          </div>
        </div>
        {!open && (
          <button className="btn small secondary" onClick={() => { setOpen(true); setMsg(null) }}>Сменить пароль</button>
        )}
      </div>
      {open && (
        <form className="add-row" onSubmit={savePassword}>
          <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Новый пароль" autoComplete="off" />
          <button className="btn small" disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить'}</button>
          <button type="button" className="btn small secondary" onClick={() => setOpen(false)}>Отмена</button>
        </form>
      )}
      <Alert msg={msg} />
    </div>
  )
}

// ---------- Страница ----------

export default function AdminStaff() {
  const me = useOutletContext()
  const [tab, setTab] = useState('positions')
  const [staff, setStaff] = useState(null)
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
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
        if (error) setError('Не удалось загрузить должности.')
        else setStaff(data)
      })
    callAdmin({ action: 'list' })
      .then((d) => setUsers(d.users))
      .catch((e) => setError('Не удалось загрузить аккаунты: ' + e.message))
  }, [reload, me.is_admin])

  if (!me.is_admin) return <Navigate to="/admin" replace />

  const refresh = () => setReload((n) => n + 1)
  const accounts = users.map((u) => ({
    ...u,
    position: staff?.find((s) => s.user_id === u.id)?.position,
  }))

  return (
    <>
      <Link to="/admin" className="back">← К обращениям</Link>
      <h1 className="page-title">Сотрудники</h1>
      <p className="muted page-lead">
        Если сотрудник ушёл, создайте аккаунт новому человеку и выберите его в нужной должности.
        Все обращения остаются за должностью.
      </p>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'positions'} className={'tab' + (tab === 'positions' ? ' active' : '')} onClick={() => setTab('positions')}>
          Должности{staff ? ' (' + staff.length + ')' : ''}
        </button>
        <button role="tab" aria-selected={tab === 'accounts'} className={'tab' + (tab === 'accounts' ? ' active' : '')} onClick={() => setTab('accounts')}>
          Аккаунты{users.length ? ' (' + users.length + ')' : ''}
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {tab === 'positions' && (
        <>
          {!staff && !error && <p className="muted center">Загрузка…</p>}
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
