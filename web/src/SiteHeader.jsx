import { Link } from 'react-router-dom'
import { LANGS, useI18n } from './i18n.jsx'

// Шапка колледжа с эмблемой и переключателем языка — на всех страницах
export default function SiteHeader() {
  const { lang, setLang, t } = useI18n()

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="site-brand" to="/">
          <img src="./hmc-logo.webp" alt="" width="48" height="48" />
          <span>
            {lang === 'kk' && <small>{t('brand.sub')}</small>}
            <b>{t('brand.name')}</b>
            {lang !== 'kk' && <small>{t('brand.sub')}</small>}
          </span>
        </Link>
        <div className="lang-switch" role="group" aria-label={t('lang.label')}>
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.code}
              title={l.name}
              aria-pressed={lang === l.code}
              onClick={() => setLang(l.code)}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
