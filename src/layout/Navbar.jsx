import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AlertTriangle, Menu, ShieldCheck, X } from 'lucide-react'
import { useLang, useRole } from '../hooks/useStore.js'
import { LANG_OPTIONS, t } from './i18n.js'

const NAV = [
  { to: '/check', key: 'check' },
  { to: '/report', key: 'report' },
  { to: '/alerts', key: 'alerts' },
  { to: '/learn', key: 'learn' },
  { to: '/my-reports', key: 'myReports' },
  { to: '/admin', key: 'admin', reviewerOnly: true },
]

function Logo({ lang }) {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/12 text-accent ring-1 ring-accent/30 transition group-hover:shadow-glow">
        <ShieldCheck className="h-5 w-5" strokeWidth={2.25} />
      </span>
      <span className="text-lg font-bold tracking-tight text-fg">{t('appName', lang)}</span>
    </Link>
  )
}

function RoleToggle({ role, setRole, lang }) {
  return (
    <div className="inline-flex rounded-full border border-border bg-surface p-0.5 text-sm" role="group" aria-label="Role">
      {['user', 'reviewer'].map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => setRole(r)}
          aria-pressed={role === r}
          className={`rounded-full px-3 py-1 font-medium transition ${
            role === r ? 'bg-accent/15 text-accent' : 'text-muted hover:text-fg'
          }`}
        >
          {t(r, lang)}
        </button>
      ))}
    </div>
  )
}

function LangPicker({ lang, setLang }) {
  return (
    <label className="inline-flex items-center">
      <span className="sr-only">{t('language', lang)}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="cursor-pointer rounded-full border border-border bg-surface py-1 pr-2 pl-3 text-sm font-medium text-fg outline-none transition hover:border-border-strong focus:border-accent"
      >
        {LANG_OPTIONS.map((o) => (
          <option key={o.code} value={o.code}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function ScammedButton({ lang, className = '' }) {
  return (
    <Link
      to="/alerts"
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-danger px-4 py-1.5 text-sm font-semibold text-white shadow-[0_6px_20px_-6px_rgb(239_68_68/0.7)] transition hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger ${className}`}
    >
      <AlertTriangle className="h-4 w-4" />
      {t('scammed', lang)}
    </Link>
  )
}

export default function Navbar() {
  const [lang, setLang] = useLang()
  const [role, setRole] = useRole()
  const { pathname } = useLocation()
  // The mobile menu stays open only on the page where it was opened, so navigating closes it.
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === pathname

  const links = NAV.filter((n) => !n.reviewerOnly || role === 'reviewer')
  const linkClass = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-[15px] font-medium transition ${
      isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-white/5 hover:text-fg'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-bg/70 backdrop-blur-xl supports-[backdrop-filter]:bg-bg/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Logo lang={lang} />

        <nav className="ml-3 hidden items-center gap-0.5 xl:flex">
          {links.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkClass}>
              {t(n.key, lang)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 xl:flex">
          <RoleToggle role={role} setRole={setRole} lang={lang} />
          <LangPicker lang={lang} setLang={setLang} />
          <ScammedButton lang={lang} />
        </div>

        <div className="ml-auto flex items-center gap-2 xl:hidden">
          <ScammedButton lang={lang} className="px-3 text-xs sm:text-sm" />
          <button
            type="button"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-label={t('menu', lang)}
            className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-fg"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border px-4 pb-4 xl:hidden">
          <nav className="flex flex-col gap-1 py-3">
            {links.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass}>
                {t(n.key, lang)}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <RoleToggle role={role} setRole={setRole} lang={lang} />
            <LangPicker lang={lang} setLang={setLang} />
          </div>
        </div>
      )}
    </header>
  )
}
