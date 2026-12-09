// Home, TrustLens layout: hero with a live triage box that tints the whole page by threat level,
// then quick links, counters, readiness, live activity, reports by category and scam of the week.
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MessageSquareText, Phone, QrCode } from 'lucide-react'
import { getBlocked, getReports } from '../../store.js'
import { useAttempts, useLang, useReports } from '../../hooks/useStore.js'
import { THREAT_COLORS, levelFromResult, useThreatLevel } from '../../layout/theme.js'
import { getScamName, scamTypeOf } from '../../lib/reports.js'
import modules from '../../data/modules.js'
import { bestByModule, quizAttempts } from '../Learn/quizStats.js'
import { h } from './strings.js'
import { t } from '../../layout/i18n.js'

const btnPrimary =
  'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 font-semibold text-on-primary transition hover:brightness-110 disabled:opacity-50'
const chip = 'inline-block rounded-full border border-border px-2.5 py-1 text-[13px] text-fg'
const linkChip = `${chip} transition hover:border-primary`

// "Tell us what happened" phrases: if money or an OTP is already gone, treat it as an emergency
// even when the engine sees no scam text. Levels match the threat scale (3 = severe).
const SITUATIONS = [
  [3, /empty|emptied|drained|khali|money (is )?gone|lost (my )?(money|savings)|paise (kat|gaye|nikal)|debited|withdrawn|gave (my )?(otp|pin)|shared (my |the )?(otp|pin)|otp (bata|de) diya|anydesk|teamviewer|blackmail|sextortion|digital arrest|hacked|खाली|पैसे कट|ओटीपी बता|रिकामे/i],
  [2, /clicked|entered (my )?(password|details|card)|shared (my )?(aadhaar|pan|card|password)|installed|apk/i],
  [1, /call|message|sms|email|link|otp|kyc|offer|prize|lottery|refund|suspicious|asked/i],
]
const situationLevel = (text) => SITUATIONS.find(([, re]) => re.test(text))?.[0] ?? 0

const PAL = ['#7F1D1D', '#EF4444', '#FCA5A5', '#B91C1C', '#F87171', '#450A0A', '#FB7185', '#DC2626']
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function CountUp({ n }) {
  const [shown, setShown] = useState(() => (reducedMotion() ? n : 0))
  useEffect(() => {
    if (reducedMotion()) return
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / 900)
      setShown(Math.round(n * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [n])
  return shown
}

function Triage({ text, level, lang }) {
  const [title, advice] = h('tri', lang)[level]
  const icon = ['✓', '!', '▲', '✕'][level]
  return (
    <div className="card mt-1 mb-3 border-2" style={{ borderColor: THREAT_COLORS[level] }}>
      <p className="font-bold">
        {icon} {title}
      </p>
      <p className="mt-1">{advice}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {level >= 2 ? (
          <>
            <a className={linkChip} href="tel:1930">{h('call1930', lang)}</a>
            <Link className={linkChip} to="/report" state={{ messageText: text }}>{h('reportNow', lang)}</Link>
            <Link className={linkChip} to="/alerts">{h('firstHour', lang)}</Link>
          </>
        ) : (
          <Link className={linkChip} to={`/check?q=${encodeURIComponent(text)}`}>{h('fullCheck', lang)}</Link>
        )}
      </div>
    </div>
  )
}

function Hero({ lang }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const typed = useDeferredValue(text.trim())

  // The checker loads after first paint so Home stays light.
  const [engine, setEngine] = useState(null)
  useEffect(() => {
    let alive = true
    import('../../checker/index.js').then((m) => alive && setEngine(() => m.analyzeSync))
    return () => {
      alive = false
    }
  }, [])

  const level = useMemo(() => {
    if (typed.length < 4) return null
    const result = engine ? engine(typed, { lang, reports: getReports(), blocked: getBlocked() }) : null
    return Math.max(situationLevel(typed), levelFromResult(result) ?? 0)
  }, [engine, typed, lang])
  useThreatLevel(level)

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return e.currentTarget.querySelector('textarea')?.focus()
    navigate(`/check?q=${encodeURIComponent(text.trim())}`)
  }

  return (
    <section>
      <p className="eyebrow">{h('eyebrow', lang)}</p>
      <h1 className="my-[0.3em] text-[clamp(32px,7vw,54px)] leading-[1.1] font-extrabold tracking-[-0.02em]">
        {h('titleA', lang)} <span className="marker">{h('titleB', lang)}</span>
      </h1>
      <p className="max-w-[62ch] text-muted">{h('lead', lang)}</p>

      <form onSubmit={submit} className="card my-3">
        <label htmlFor="home-input" className="block">{h('inputLabel', lang)}</label>
        <textarea
          id="home-input"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={h('placeholder', lang)}
          className="mt-1 mb-2.5 w-full rounded-lg border border-border bg-transparent p-2.5 text-fg placeholder:text-faint"
        />
        <div aria-live="polite">{level != null && <Triage text={typed} level={level} lang={lang} />}</div>
        <p className="mb-2.5 text-sm text-warning">{h('noSecrets', lang)}</p>
        <button type="submit" className={btnPrimary}>{h('analyse', lang)}</button>
      </form>
    </section>
  )
}

function Readiness({ attempts, lang }) {
  const best = bestByModule(attempts)
  const done = Object.keys(best).length
  const top = Math.max(0, ...Object.values(best))
  const checks = attempts.filter((a) => a.type === 'check').length
  const n = Math.min(100, Math.round((done / modules.length) * 50 + top * 0.3 + Math.min(checks, 10) * 2))
  const C = 2 * Math.PI * 30
  return (
    <div className="card my-3 flex items-center gap-3">
      <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`${n}%`} className="shrink-0">
        <circle cx="38" cy="38" r="30" fill="none" stroke="var(--color-border)" strokeWidth="7" />
        <circle cx="38" cy="38" r="30" fill="none" stroke="var(--color-primary)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(C * n) / 100} ${C}`} transform="rotate(-90 38 38)" />
        <text x="38" y="43" textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor">{n}</text>
      </svg>
      <div>
        <p className="font-bold">{h('readiness', lang)}</p>
        <p className="text-sm text-muted">
          {h(n < 30 ? 'readyLow' : n < 70 ? 'readyMid' : 'readyHigh', lang)}{' '}
          <Link to="/learn" className="font-semibold text-fg underline underline-offset-2">{h('learnLink', lang)}</Link>
        </p>
      </div>
    </div>
  )
}

function Ticker({ lang }) {
  const lines = h('ticker', lang)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reducedMotion()) return
    const id = setInterval(() => setI((x) => x + 1), 2500)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="card my-3">
      <span className="text-sm text-muted">{h('activity', lang)}</span> <b>{lines[i % lines.length]}</b>
    </div>
  )
}

function Donut({ data }) {
  const total = data.reduce((a, [, v]) => a + v, 0) || 1
  const L = 2 * Math.PI * 50
  const arcs = data.map(([label, v], i) => {
    const start = data.slice(0, i).reduce((a, [, x]) => a + (x / total) * L, 0)
    return { label, v, len: (v / total) * L, start, color: PAL[i % PAL.length] }
  })
  return (
    <div className="mt-2 flex flex-wrap items-center gap-4">
      <svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Donut chart" className="shrink-0">
        <g transform="rotate(-90 60 60)">
          {arcs.map((a) => (
            <circle key={a.label} cx="60" cy="60" r="50" fill="none" stroke={a.color} strokeWidth="16" strokeDasharray={`${Math.max(0, a.len - 2.5)} ${L}`} strokeDashoffset={-a.start}>
              <title>{`${a.label}: ${a.v}`}</title>
            </circle>
          ))}
        </g>
        <text x="60" y="68" textAnchor="middle" fontSize="22" fontWeight="700" fill="currentColor">{total}</text>
      </svg>
      <ul className="space-y-0.5">
        {arcs.map((a) => (
          <li key={a.label}>
            <span style={{ color: a.color }} aria-hidden="true">●</span> {a.label} <b>{a.v}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Home() {
  const [lang] = useLang()
  const reports = useReports()
  const attempts = useAttempts()

  const byCategory = useMemo(() => {
    const counts = {}
    for (const r of reports) {
      const name = getScamName(scamTypeOf(r))
      counts[name] = (counts[name] || 0) + 1
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }, [reports])

  const stats = [
    [reports.length, 'statReports'],
    [attempts.filter((a) => a.type === 'check').length, 'statChecks'],
    [quizAttempts(attempts).length, 'statQuizzes'],
  ]
  const links = ['/report', '/learn']
  // The three Check tabs, each shown as its own feature (same labels as the navbar).
  const checkFeatures = [
    { key: 'checkMessage', to: '/check?tab=message', icon: MessageSquareText },
    { key: 'checkQr', to: '/check?tab=qr', icon: QrCode },
    { key: 'checkPhone', to: '/check?tab=phone', icon: Phone },
  ]

  return (
    <div className="mx-auto max-w-[920px]">
      <Hero lang={lang} />

      <div className="my-2 flex flex-wrap gap-1.5">
        {h('chips', lang).map((c) => (
          <span key={c} className={chip}>{c}</span>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {checkFeatures.map(({ key, to, icon: Icon }, i) => (
          <Link key={key} to={to} className="card block">
            <b className="inline-flex items-center gap-1.5">
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {`0${i + 1} · ${t(key, lang)}`}
            </b>
            <br />
            <span className="text-sm text-muted">{t(`${key}Desc`, lang)}</span>
          </Link>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {h('cards', lang).map(([title, body], i) => (
          <Link key={title} to={links[i]} className="card block">
            <b>{title}</b>
            <br />
            <span className="text-sm text-muted">{body}</span>
          </Link>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map(([n, key]) => (
          <div key={key} className="card max-sm:p-3 max-sm:text-sm">
            <div className="text-[30px] leading-tight font-extrabold tracking-[-0.02em]">
              <CountUp n={n} />
            </div>
            {h(key, lang)}
          </div>
        ))}
      </div>

      <Readiness attempts={attempts} lang={lang} />
      <Ticker lang={lang} />

      <div className="card my-3">
        <b>{h('byCategory', lang)}</b>
        <Donut data={byCategory} />
      </div>

      <div className="card my-3">
        <b>{h('weekTitle', lang)}</b>
        <p className="mt-1 text-sm text-muted">{h('weekBody', lang)}</p>
      </div>
    </div>
  )
}
