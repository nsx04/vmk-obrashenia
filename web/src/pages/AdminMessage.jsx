import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { useI18n } from '../i18n.jsx'

const STATUSES = ['new', 'in_progress', 'answered', 'closed', 'spam']

export default function AdminMessage() {
  const { t, pos, cat, date } = useI18n()
  const { id } = useParams()
  const me = useOutletContext()
  const navigate = useNavigate()
  const [msg, setMsg] = useState(undefined)
  const [reply, setReply] = useState('')
  const [status, setStatus] = useState('new')
  const [busy, setBusy] = useState(false)
  const [info, setInfo] = useState(null) // { type: 'ok' | 'error', key }

  useEffect(() => {
    supabase
      .from('messages')
      .select('*, staff(position)')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setMsg(data ?? null)
        if (data) {
          setReply(data.reply ?? '')
          setStatus(data.status)
          supabase.rpc('log_open', { p_message_id: id }) // запись в журнал
        }
      })
  }, [id])

  async function save() {
    setBusy(true)
    setInfo(null)
    const newReply = reply.trim() || null
    const replyChanged = newReply !== (msg.reply ?? null)

    const { data, error } = await supabase
      .from('messages')
      .update({ reply: newReply, status })
      .eq('id', id)
      .select('*, staff(position)')
      .single()

    if (error) {
      setBusy(false)
      return setInfo({ type: 'error', key: 'msg.saveFail' })
    }

    setMsg(data)
    setStatus(data.status)

    if (replyChanged && newReply && data.student_chat_id) {
      const { error: fnError } = await supabase.functions.invoke('notify-reply', { body: { message_id: id } })
      setInfo(fnError
        ? { type: 'error', key: 'msg.tgFail' }
        : { type: 'ok', key: 'msg.tgOk' })
    } else {
      setInfo({ type: 'ok', key: 'msg.saved' })
    }
    setBusy(false)
  }

  // Удаление — только для администратора (право проверяет база)
  async function remove() {
    if (!window.confirm(t('msg.deleteConfirm', { n: msg.number }))) return
    setBusy(true)
    const { data, error } = await supabase.from('messages').delete().eq('id', id).select('id')
    setBusy(false)
    if (error || !data?.length) return setInfo({ type: 'error', key: 'msg.deleteFail' })
    navigate('/admin')
  }

  if (msg === undefined) return <p className="muted center">{t('common.loading')}</p>
  if (msg === null) return <div className="alert error">{t('msg.notFound')}</div>

  return (
    <>
      <Link to="/admin" className="back">{t('send.toList')}</Link>

      <div className="card">
        <div className="msg-top">
          <h2>{t('msg.title', { n: msg.number })}</h2>
          <span className={'badge ' + msg.status}>{t('status.' + msg.status)}</span>
        </div>

        <dl className="details">
          <dt>{t('msg.date')}</dt><dd>{date(msg.created_at)}</dd>
          <dt>{t('msg.topic')}</dt><dd>{cat(msg.category)}</dd>
          {me.is_admin && <><dt>{t('msg.to')}</dt><dd>{pos(msg.staff?.position)}</dd></>}
          <dt>{t('msg.phone')}</dt>
          <dd>{msg.phone ? <a href={'tel:' + msg.phone}>{msg.phone}</a> : <span className="muted">{t('msg.phoneDeleted')}</span>}</dd>
        </dl>

        <div className="msg-text">{msg.text}</div>
      </div>

      <div className="card">
        <h3>{t('msg.reply')}</h3>
        {msg.replied_at && <p className="muted small">{t('msg.lastReply', { d: date(msg.replied_at) })}</p>}
        <div className="form">
          <textarea
            rows={6}
            maxLength={3000}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder={t('msg.replyPh')}
          />
          <label>
            {t('msg.status')}
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((key) => (
                <option key={key} value={key}>{t('status.' + key)}</option>
              ))}
            </select>
          </label>
          {info && <div className={'alert ' + (info.type === 'ok' ? 'ok' : 'error')}>{t(info.key)}</div>}
          <button className="btn" onClick={save} disabled={busy}>
            {busy ? t('common.saving') : t('common.save')}
          </button>
          {me.is_admin && (
            <button className="btn" style={{ background: '#fff', color: '#b91c1c', border: '1px solid #fecaca' }} onClick={remove} disabled={busy}>
              {t('msg.delete')}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
