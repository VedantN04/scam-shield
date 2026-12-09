import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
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

function ShieldIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.9 8 10 4.6-1.1 8-5 8-10v-6l-8-3Z" fill="currentColor" />
      <path d="m8.5 12 2.5 2.5 4.5-5" stroke="#0f1f3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function RoleToggle({ role, setRole, lang }) {
  return (
    <div className="inline-flex rounded-full bg-navy-800 p-0.5 text-sm" role="group" aria-label="Role">
      {['user', 'reviewer'].map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => setRole(r)}
          aria-pressed={role === r}
          className={`rounded-full px-3 py-1 font-medium transition ${
            role === r ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-200 hover:text-white'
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
        className="cursor-pointer rounded-full border-0 bg-navy-800 py-1 pl-3 pr-2 text-sm font-medium text-white outline-none ring-1 ring-navy-700 focus:ring-2 focus:ring-white"
      >
        {LANG_OPTIONS.map((o) => (
          <option key={o.code} value={o.code} className="text-navy-900">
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
      className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-risk-high px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${className}`}
    >
      <span aria-hidden="true">⚠</span>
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
    `rounded-lg px-3 py-2 text-[15px] font-medium transition ${
      isActive ? 'bg-navy-800 text-white' : 'text-navy-200 hover:bg-navy-800/60 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-20 bg-navy-900 text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Link to="/" className="flex items-center gap-2 text-white">
          <ShieldIcon />
          <span className="text-lg font-bold tracking-tight">{t('appName', lang)}</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {links.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkClass}>
              {t(n.key, lang)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <RoleToggle role={role} setRole={setRole} lang={lang} />
          <LangPicker lang={lang} setLang={setLang} />
          <ScammedButton lang={lang} />
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <ScammedButton lang={lang} className="px-3 text-xs sm:text-sm" />
          <button
            type="button"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-label={t('menu', lang)}
            className="rounded-lg p-2 text-navy-100 hover:bg-navy-800"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-navy-800 px-4 pb-4 lg:hidden">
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
