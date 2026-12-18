import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { supabase, TG_BOT } from '../supabase.js'
import { URGENT_FOR } from '../config.js'
import { CATEGORIES, useI18n } from '../i18n.jsx'

export default function Send() {
  const { t, pos, cat } = useI18n()
  const { staffId } = useParams()
  const location = useLocation()
  const [position, setPosition] = useState(location.state?.position ?? '')

  const [step, setStep] = useState('form') // form → verify → done
  const [category, setCategory] = useState(CATEGORIES[0])
  const [text, setText] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const [number, setNumber] = useState(null)

  // Если открыли по прямой ссылке — подгружаем название должности
  useEffect(() => {
    if (position) return
    supabase.rpc('list_recipients').then(({ data }) => {
      const found = data?.find((s) => s.id === staffId)
      setPosition(found ? found.position : null)
    })
  }, [position, staffId])

  // Пока студент подтверждает номер в Telegram — проверяем статус каждые 3 сек.
  useEffect(() => {
    if (step !== 'verify') return
    const timer = setInterval(async () => {
      const { data } = await supabase.rpc('draft_status', { p_token: token })
      const row = data?.[0]
      if (row && row.status !== 'pending') {
        setNumber(row.number)
        setStep('done')
      }
    }, 3000)
    return () => clearInterval(timer)
  }, [step, token])

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (text.trim().length < 10) return setError(t('send.errShort'))
    if (!consent) return setError(t('send.errConsent'))

    setBusy(true)
    const { data, error } = await supabase.rpc('create_draft', {
      p_staff_id: staffId,
      p_category: category,
      p_text: text,
    })
    setBusy(false)

    if (error) {
      return setError(error.message === 'Адресат не найден' ? t('send.notFound') : t('send.errGeneric'))
    }
    setToken(data)
    setStep('verify')
  }

  if (position === null) {
    return (
      <div className="page">
        <div className="alert error">{t('send.notFound')}</div>
        <Link to="/" className="btn secondary">{t('send.toList')}</Link>
      </div>
    )
  }

  const isUrgent = URGENT_FOR.includes(position)

  return (
    <div className="page">
      {step === 'form' && <Link to="/" className="back">{t('common.back')}</Link>}

      <div className="card">
        <div className="card-label">{t('send.to')}</div>
        <h2>{position ? pos(position) : '…'}</h2>

        {step === 'form' && (
          <form onSubmit={submit} className="form">
            {isUrgent && <div className="alert warn">🚨 {t('send.urgent')}</div>}

            <label>
              {t('send.topic')}
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{cat(c)}</option>)}
              </select>
            </label>

            <label>
              {t('send.text')}
              <textarea
                rows={7}
                maxLength={3000}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('send.placeholder')}
              />
              <span className="counter">{text.length} / 3000</span>
            </label>

            <p className="note small">🔒 {t('privacy')}</p>

            <label className="check">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>{t('send.consent')}</span>
            </label>

            {error && <div className="alert error">{error}</div>}

            <button className="btn" disabled={busy}>
              {busy ? t('send.sending') : t('send.next')}
            </button>
          </form>
        )}

        {step === 'verify' && (
          <div className="verify">
            <p><b>{t('send.verifyTitle')}</b></p>
            <ol>
              <li>{t('send.step1')}</li>
              <li>{t('send.step2')}</li>
              <li>{t('send.step3')}</li>
            </ol>
            <a className="btn tg" href={'https://t.me/' + TG_BOT + '?start=' + token} target="_blank" rel="noreferrer">
              {t('send.confirmTg')}
            </a>
            <p className="muted small center">{t('send.waiting')}</p>
          </div>
        )}

        {step === 'done' && (
          <div className="done">
            <div className="done-icon">✅</div>
            <h3>{t('send.done', { n: number })}</h3>
            <p>{t('send.doneHint')}</p>
            <Link to="/" className="btn secondary">{t('send.home')}</Link>
          </div>
        )}
      </div>
    </div>
  )
}
