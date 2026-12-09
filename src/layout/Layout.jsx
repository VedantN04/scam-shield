import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useLang } from '../hooks/useStore.js'
import Navbar from './Navbar.jsx'
import { t } from './i18n.js'

// Clears what this device added (reports, quiz attempts, blocked numbers); the seed reports come back on reload.
const DEMO_KEYS = ['reports', 'attempts', 'blocked', 'seeded']
function resetDemo(lang) {
  if (!window.confirm(t('resetConfirm', lang))) return
  DEMO_KEYS.forEach((k) => localStorage.removeItem(`scam-shield:${k}`))
  window.location.reload()
}

// Feeds the card spotlight (see @utility card in index.css).
function trackSpotlight(e) {
  const card = e.target.closest?.('.card')
  if (!card) return
  const r = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${e.clientX - r.left}px`)
  card.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Footer({ lang }) {
  return (
    <footer className="px-3.5 pt-6 pb-8 text-center text-sm text-muted">
      <p className="mx-auto max-w-2xl">{t('disclaimer', lang)}</p>
      <p className="mt-2">
        {t('demoNote', lang)}{' '}
        <a href="tel:1930" className="font-semibold text-fg underline-offset-2 hover:underline">1930</a>
        {' · '}
        <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="font-semibold text-fg underline-offset-2 hover:underline">
          cybercrime.gov.in
        </a>
      </p>
      <button
        type="button"
        onClick={() => resetDemo(lang)}
        className="mt-3 rounded-lg border border-border bg-surface px-2.5 py-0.5 text-xs text-fg transition hover:border-primary"
      >
        {t('resetDemo', lang)}
      </button>
    </footer>
  )
}

export default function Layout() {
  const [lang] = useLang()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip" onPointerMove={trackSpotlight}>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-3.5 pt-5 pb-14">
        <Outlet />
      </main>
      <Footer lang={lang} />
    </div>
  )
}
