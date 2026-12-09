import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { ExternalLink, PhoneCall, ShieldCheck } from 'lucide-react'
import { useLang } from '../hooks/useStore.js'
import Navbar from './Navbar.jsx'
import { t } from './i18n.js'

const YEAR = new Date().getFullYear()

function Footer({ lang }) {
  return (
    <footer className="mt-16 border-t border-border bg-surface/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/12 text-accent ring-1 ring-accent/30">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="font-bold text-fg">{t('appName', lang)}</p>
            <p className="text-sm text-faint">© {YEAR} · Built for a safer digital India</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="tel:1930"
            className="inline-flex items-center gap-2 rounded-full border border-danger/40 bg-danger/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-danger/20"
          >
            <PhoneCall className="h-4 w-4" /> Helpline 1930
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-fg transition hover:border-accent/50 hover:text-accent"
          >
            cybercrime.gov.in <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const [lang] = useLang()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>
      <Footer lang={lang} />
    </div>
  )
}
