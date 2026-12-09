// TrustLens-style navbar: glass bar, plain text links with an underline for the current page,
// a live "Threat:" pill, theme toggle, and the red "I've been scammed" button.
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AlertTriangle, MessageSquareText, Moon, Phone, QrCode, Sun } from 'lucide-react'
import { useLang, useRole } from '../hooks/useStore.js'
import { LANG_OPTIONS, t } from './i18n.js'
import { THREAT_COLORS, toggleTheme, useTheme, useThreat } from './theme.js'

const NAV = [
  { to: '/', key: 'home', end: true },
  // The three Check tabs are separate items, each active only on its own tab.
  { to: '/check?tab=message', key: 'checkMessage', tab: 'message', icon: MessageSquareText },
  { to: '/check?tab=qr', key: 'checkQr', tab: 'qr', icon: QrCode },
  { to: '/check?tab=phone', key: 'checkPhone', tab: 'phone', icon: Phone },
  { to: '/report', key: 'report' },
  { to: '/my-reports', key: 'myReports' },
  { to: '/alerts', key: 'alerts' },
  { to: '/learn', key: 'learn' },
  { to: '/defence', key: 'defence' }, // Phase 2: J.A.R.V.I.S. vs U.L.T.R.O.N. review board
  { to: '/how-it-works', key: 'howItWorks' },
  { to: '/admin', key: 'admin', reviewerOnly: true },
]

/** Which Check tab is showing (mirrors the Check page: ?tab=, else phone for a phone-looking ?q=, else message). */
function activeCheckTab(pathname, search) {
  if (pathname !== '/check') return null
  const p = new URLSearchParams(search)
  const tab = p.get('tab')
  if (['message', 'qr', 'phone'].includes(tab)) return tab
  const q = (p.get('q') || '').trim()
  return /^\+?[\d\s\-()]{8,18}$/.test(q) && q.replace(/\D/g, '').length >= 8 ? 'phone' : 'message'
}

const linkClass = ({ isActive }) =>
  `shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[15px] transition ${
    isActive ? 'text-fg shadow-[inset_0_-2px_var(--color-primary)] rounded-b-none' : 'text-muted hover:text-fg'
  }`

function ThreatPill({ lang, className = '' }) {
  const level = useThreat()
  const label = t('threatLevels', lang)[level == null ? 0 : level + 1]
  const color = level == null ? undefined : THREAT_COLORS[level]
  return (
    <span
      role="status"
      className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.06em] text-fg transition-colors duration-500 ${className}`}
      style={{ borderColor: color ?? 'var(--color-border)', color }}
    >
      {t('threat', lang)}: {label}
    </span>
  )
}

function ThemeToggle({ lang }) {
  const theme = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={t('toggleTheme', lang)}
      title={t('toggleTheme', lang)}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-fg transition hover:border-primary"
    >
      <Icon className="h-4 w-4" />
    </button>
  )
}

function RoleToggle({ role, setRole, lang }) {
  return (
    <div className="inline-flex shrink-0 rounded-lg border border-border bg-surface p-0.5 text-sm" role="group" aria-label="Role">
      {['user', 'reviewer'].map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => setRole(r)}
          aria-pressed={role === r}
          className={`rounded-md px-2.5 py-1 font-semibold transition ${role === r ? 'bg-primary text-on-primary' : 'text-muted hover:text-fg'}`}
        >
          {t(r, lang)}
        </button>
      ))}
    </div>
  )
}

function LangPicker({ lang, setLang }) {
  return (
    <label className="inline-flex shrink-0 items-center">
      <span className="sr-only">{t('language', lang)}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="h-8 cursor-pointer rounded-lg border border-border bg-surface px-2 text-sm font-semibold text-fg outline-none transition hover:border-primary"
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

function ScammedButton({ lang }) {
  return (
    <Link
      to="/alerts"
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#dc2626] px-3 text-sm font-bold whitespace-nowrap text-white transition hover:brightness-110"
    >
      <AlertTriangle className="h-4 w-4" />
      {t('scammed', lang)}
    </Link>
  )
}

export default function Navbar() {
  const [lang, setLang] = useLang()
  const [role, setRole] = useRole()
  const { pathname, search } = useLocation()
  const checkTab = activeCheckTab(pathname, search)
  const links = NAV.filter((n) => !n.reviewerOnly || role === 'reviewer')

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface backdrop-blur-md">
      <div className="mx-auto flex h-13 max-w-5xl items-center gap-2 px-3.5">
        <Link to="/" className="mr-1 shrink-0 text-lg font-extrabold tracking-tight text-fg">
          <span aria-hidden="true">◈ </span>
          {t('appName', lang)}
        </Link>
        <ThreatPill lang={lang} className="hidden md:inline-block" />
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <RoleToggle role={role} setRole={setRole} lang={lang} />
            <LangPicker lang={lang} setLang={setLang} />
          </div>
          <ThemeToggle lang={lang} />
          <ScammedButton lang={lang} />
        </div>
      </div>
      <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-2.5 pb-1.5 [scrollbar-width:none]">
        {links.map((n) =>
          n.tab ? (
            <Link
              key={n.to}
              to={n.to}
              aria-current={checkTab === n.tab ? 'page' : undefined}
              className={`${linkClass({ isActive: checkTab === n.tab })} inline-flex items-center gap-1.5`}
            >
              <n.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t(n.key, lang)}
            </Link>
          ) : (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>
              {t(n.key, lang)}
            </NavLink>
          ),
        )}
        <div className="ml-auto flex items-center gap-2 pl-3 md:hidden">
          <ThreatPill lang={lang} />
          <RoleToggle role={role} setRole={setRole} lang={lang} />
          <LangPicker lang={lang} setLang={setLang} />
        </div>
      </nav>
    </header>
  )
}
