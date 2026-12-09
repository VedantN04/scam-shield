// Phase 2 "Doomsday" board: J.A.R.V.I.S. (resolved) vs U.L.T.R.O.N. (unresolved).
// Anaisha's TrustLens #defence page, on the shared app; data + rules in src/lib/review.js / reviewActions.js.
// The board's threat level drives the TrustLens page tint + navbar "Threat:" pill (useThreatLevel).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bot, Check, RotateCcw, ShieldAlert, ShieldCheck, Sparkles, UserCheck } from 'lucide-react'
import { useLang, useReviews, useRole } from '../../hooks/useStore.js'
import { Card, PageHeader, RiskBadge } from '../../layout/ui.jsx'
import { THREAT_COLORS, useThreatLevel } from '../../layout/theme.js'
import { compareResults, panelOf, reviewStats, splitPanels, statusOf, threatLevel } from '../../lib/review.js'
import { ensureReviewsSeeded, reopen, resetBoard, reviewItem, startDemo, syncReportsToBoard } from '../../lib/reviewActions.js'
import { getScamLabel } from '../../lib/reports.js'
import { d } from './strings.js'

const THREAT_ORDER = ['LOW', 'GUARDED', 'ELEVATED', 'SEVERE']
const THREAT_STYLE = Object.fromEntries(THREAT_ORDER.map((lv, i) => [lv, { color: THREAT_COLORS[i], pct: [4, 30, 62, 100][i] }]))
const LEVEL_TEXT = { high: 'text-danger', medium: 'text-warning', low: 'text-safe' }
const STATUS_CHIP = {
  pending: 'bg-white/5 text-muted ring-border',
  inconclusive: 'bg-warning/12 text-warning ring-warning/35',
  cleared: 'bg-safe/12 text-safe ring-safe/35',
  neutralised: 'bg-accent/12 text-accent ring-accent/35',
}
const chip = 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1'
const btn = 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40'
const fmt = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

function AutoBadge({ automated, lang }) {
  return (
    <span className="text-sm">
      <span className="text-faint">{d('automated', lang)}: </span>
      <strong className={`tabular-nums ${LEVEL_TEXT[automated.level]}`}>
        {automated.level.toUpperCase()} {automated.score}
      </strong>
    </span>
  )
}

function ManualBadge({ item, lang }) {
  const st = statusOf(item)
  return (
    <span className="text-sm">
      <span className="text-faint">{d('manual', lang)}: </span>
      {item.review ? <span className="font-semibold text-fg">{item.review.verdict}</span> : <span className="text-muted">{d('awaiting', lang)}</span>}
      {st === 'inconclusive' && <span className={`${chip} ml-2 ${STATUS_CHIP.inconclusive}`}>{d('st_inconclusive', lang)}</span>}
    </span>
  )
}

function AgreeBadge({ item, lang }) {
  const c = compareResults(item)
  if (!c) return null
  return (
    <span
      className={`${chip} ${c.agree ? 'bg-safe/12 text-safe ring-safe/35' : 'bg-danger/12 text-danger ring-danger/35'}`}
      title={d(`out_${c.outcome}`, lang)}
    >
      {c.agree ? <Check className="h-3 w-3" /> : '≠'} {d(c.agree ? 'agree' : 'disagree', lang)} · {d(`out_${c.outcome}`, lang)}
    </span>
  )
}

function ThreatCard({ threat, lang }) {
  const st = THREAT_STYLE[threat.level]
  return (
    <section className="card" style={{ borderColor: `color-mix(in srgb, ${st.color} 55%, var(--color-border))` }} aria-live="polite">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">{d('threat', lang)}</p>
          <p className="type-display text-5xl leading-none transition-colors duration-700" style={{ color: st.color }}>
            {threat.level}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-sm text-fg [overflow-wrap:anywhere]">{threat.formula}</p>
          <p className="mt-0.5 text-sm text-muted">{d('threatFrom', lang)}</p>
        </div>
      </div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div className="h-full rounded-full transition-[width,background-color] duration-700" style={{ width: `${st.pct}%`, background: st.color }} />
      </div>
      <p className="mt-2 text-xs text-faint">{d('threatScale', lang)}</p>
    </section>
  )
}

function Stats({ stats, lang }) {
  const cells = [
    [d('statReviewed', lang), stats.reviewed, `${stats.total} total`],
    [d('statAgreement', lang), stats.agreementPct == null ? '—' : `${stats.agreementPct}%`, `${stats.agree}/${stats.decided} ${d('statAgreementNote', lang)}`],
    [d('statFP', lang), stats.falsePositives, 'flagged, but safe'],
    [d('statFN', lang), stats.falseNegatives, 'not flagged, but a scam'],
    [d('statInconclusive', lang), stats.inconclusive, 'still in U.L.T.R.O.N.'],
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {cells.map(([label, value, sub]) => (
        <div key={label} className="rounded-xl border border-border bg-surface/70 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-faint">{label}</dt>
          <dd className="type-display mt-1 text-3xl text-fg tabular-nums">{value}</dd>
          <dd className="text-xs text-muted">{sub}</dd>
        </div>
      ))}
    </dl>
  )
}

function ItemRow({ item, selected, fresh, onSelect, lang }) {
  const mono = item.content.kind !== 'text'
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        aria-pressed={selected}
        className={`w-full rounded-xl border px-4 py-3 text-left transition ${
          selected ? 'border-accent bg-accent/5 shadow-glow' : 'border-border hover:border-border-strong hover:bg-white/[0.02]'
        } ${fresh ? 'animate-[pulse_1.2s_ease-in-out_2]' : ''}`}
      >
        <p className={`line-clamp-2 text-fg [overflow-wrap:anywhere] ${mono ? 'font-mono text-[13px]' : 'text-[15px]'}`}>{item.content.value}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <AutoBadge automated={item.automated} lang={lang} />
          <ManualBadge item={item} lang={lang} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`${chip} bg-white/5 text-muted ring-border`}>{d(`src_${item.source}`, lang)}</span>
          {item.automated.scamType && <span className="text-xs text-faint">{getScamLabel(item.automated.scamType, lang)}</span>}
          <AgreeBadge item={item} lang={lang} />
        </div>
      </button>
    </li>
  )
}

function Panel({ side, items, selectedId, freshId, onSelect, lang }) {
  const isJ = side === 'jarvis'
  const Icon = isJ ? ShieldCheck : ShieldAlert
  return (
    <section className={`card flex flex-col ${isJ ? 'border-accent/40' : 'border-danger/40'}`} aria-label={d(side, lang)}>
      <header className="mb-3 flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${isJ ? 'bg-accent/12 text-accent ring-accent/30' : 'bg-danger/12 text-danger ring-danger/30'}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="type-display text-2xl leading-none text-fg">{d(side, lang)}</h2>
          <p className="text-sm text-muted">{d(`${side}Sub`, lang)}</p>
        </div>
        <span className="type-display text-3xl tabular-nums text-fg">{items.length}</span>
      </header>
      {items.length ? (
        <ul className="space-y-2">
          {items.map((it) => (
            <ItemRow key={it.id} item={it} selected={it.id === selectedId} fresh={it.id === freshId} onSelect={onSelect} lang={lang} />
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-muted">{d('empty', lang)}</p>
      )}
    </section>
  )
}

function Detail({ item, isReviewer, onSwitchRole, lang }) {
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const a = item.automated
  const st = statusOf(item)

  const decide = (status) => {
    if (note.trim().length < 5) return setErr(d('reasonShort', lang))
    reviewItem(item.id, status, note.trim())
    setNote('')
    setErr('')
  }

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold text-fg">{d('detailTitle', lang)}</h2>
        <span className={`${chip} ${STATUS_CHIP[st]}`}>{d(`st_${st}`, lang)}</span>
      </div>
      <p className={`rounded-xl bg-navy-50 p-3 text-fg [overflow-wrap:anywhere] ${item.content.kind !== 'text' ? 'font-mono text-sm' : ''}`}>{item.content.value}</p>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Automated (frozen) */}
        <div className="rounded-xl border border-border p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-faint">
            <Bot className="h-4 w-4" /> {d('automated', lang)}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className={`type-display text-4xl tabular-nums ${LEVEL_TEXT[a.level]}`}>{a.score}</span>
            <RiskBadge risk={a.level}>{a.level.toUpperCase()}</RiskBadge>
          </div>
          {a.flags.length ? (
            <ul className="mt-3 space-y-1 text-sm">
              {a.flags.map((f) => (
                <li key={f.id} className="flex justify-between gap-3">
                  <span className="text-muted">{f.label}</span>
                  <span className="tabular-nums text-fg">+{f.weight}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">{d('noFlags', lang)}</p>
          )}
          <p className="mt-3 text-xs text-faint">
            🔒 {d('originalKept', lang)} · {fmt(a.checkedAt)}
          </p>
        </div>

        {/* Manual */}
        <div className="rounded-xl border border-border p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-faint">
            <UserCheck className="h-4 w-4" /> {d('manual', lang)}
          </p>
          {item.review ? (
            <>
              <p className="mt-2 text-lg font-semibold text-fg">{item.review.verdict}</p>
              {item.review.note && <p className="mt-1 text-sm text-muted">“{item.review.note}”</p>}
              <p className="mt-2 text-xs text-faint">
                {item.review.reviewer} · {fmt(item.review.reviewedAt)}
              </p>
              <div className="mt-3">
                <AgreeBadge item={item} lang={lang} />
              </div>
            </>
          ) : (
            <p className="mt-2 text-muted">{d('notReviewed', lang)}</p>
          )}
        </div>
      </div>

      {/* Reviewer actions */}
      {isReviewer ? (
        <div className="space-y-3 rounded-xl border border-border-strong p-4">
          {panelOf(item) === 'ultron' ? (
            <>
              <label className="block">
                <span className="text-sm font-semibold text-fg">{d('reasonLabel', lang)}</span>
                <input
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value)
                    setErr('')
                  }}
                  placeholder={d('reasonPh', lang)}
                  className="mt-1 w-full rounded-lg border-0 bg-navy-50 px-3 py-2.5 text-fg ring-1 ring-border placeholder:text-faint focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </label>
              {err && <p className="text-sm text-danger" role="alert">{err}</p>}
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  ['cleared', 'bg-safe/15 text-safe ring-1 ring-safe/40 hover:bg-safe/25'],
                  ['neutralised', 'bg-accent/15 text-accent ring-1 ring-accent/40 hover:bg-accent/25'],
                  ['inconclusive', 'bg-warning/12 text-warning ring-1 ring-warning/35 hover:bg-warning/20'],
                ].map(([s, cls]) => (
                  <button key={s} type="button" onClick={() => decide(s)} className={`${btn} flex-col gap-0 rounded-xl py-2.5 ${cls}`}>
                    <span>{d(`mark${s[0].toUpperCase()}${s.slice(1)}`, lang)}</span>
                    <span className="text-xs font-normal opacity-80">{d(`mark${s[0].toUpperCase()}${s.slice(1)}2`, lang)}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button type="button" onClick={() => reopen(item.id, 'Reopened for another look')} className={`${btn} bg-white/5 text-fg ring-1 ring-border hover:bg-white/10`}>
              <RotateCcw className="h-4 w-4" /> {d('reopen', lang)}
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border-strong p-4">
          <p className="text-muted">{d('reviewerOnly', lang)}</p>
          <button type="button" onClick={onSwitchRole} className={`${btn} bg-accent text-bg hover:bg-accent-strong`}>
            {d('switchReviewer', lang)}
          </button>
        </div>
      )}

      {/* History */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">{d('history', lang)}</p>
        <ol className="space-y-2 border-l border-border pl-4">
          {item.history.map((h, i) => (
            <li key={i} className="text-sm">
              <span className="font-semibold text-fg">{h.action}</span> <span className="text-faint">· {h.by} · {fmt(h.at)}</span>
              {h.note && <p className="text-muted">{h.note}</p>}
            </li>
          ))}
        </ol>
      </div>
    </Card>
  )
}

function DemoCard({ demo, item, isReviewer, onStart, onSwitchRole, lang }) {
  const st = item ? statusOf(item) : null
  const step = !demo ? 0 : !item ? 1 : panelOf(item) === 'jarvis' ? 4 : st === 'inconclusive' ? 3 : 2
  const steps = ['demoStep1', 'demoStep2', 'demoStep3', 'demoStep4']
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
          <Sparkles className="h-5 w-5 text-accent" /> {d('demoTitle', lang)}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onStart('falseAlarm')} className={`${btn} bg-accent text-bg hover:bg-accent-strong`}>
            {d('demoFalseAlarm', lang)} <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onStart('scam')} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
            {d('demoScam', lang)}
          </button>
        </div>
      </div>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Demo progress">
        {steps.map((k, i) => {
          const done = step > i + 1 || step === 4
          const active = step === i + 1 && step !== 4
          return (
            <li
              key={k}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                done ? 'border-safe/40 text-safe' : active ? 'border-accent text-accent shadow-glow' : 'border-border text-faint'
              }`}
            >
              <span className="type-display text-lg tabular-nums">{done ? '✓' : i + 1}</span> {d(k, lang)}
            </li>
          )
        })}
      </ol>
      {demo && item && step === 2 && (
        <p className="text-sm text-fg">
          {d(demo.kind === 'scam' ? 'demoHintNeutralise' : 'demoHintClear', lang)}
          {!isReviewer && (
            <button type="button" onClick={onSwitchRole} className="ml-2 font-semibold text-accent underline-offset-4 hover:underline">
              {d('switchReviewer', lang)} →
            </button>
          )}
        </p>
      )}
      {step === 4 && <p className="text-sm font-semibold text-safe">{d('demoDone', lang)}</p>}
    </Card>
  )
}

export default function Defence() {
  const [lang] = useLang()
  const [role, setRole] = useRole()
  const items = useReviews()
  const [params, setParams] = useSearchParams()
  const [demo, setDemo] = useState(null) // { id, kind }
  const detailRef = useRef(null)
  const selectedId = params.get('item')

  // Seed the board and pull in reports filed on this device (simulated server sync).
  useEffect(() => {
    ensureReviewsSeeded()
    syncReportsToBoard()
  }, [])

  const { ultron, jarvis } = useMemo(() => splitPanels(items), [items])
  const threat = useMemo(() => threatLevel(items), [items])
  const stats = useMemo(() => reviewStats(items), [items])
  const selected = items.find((it) => it.id === selectedId) || null
  const demoItem = demo ? items.find((it) => it.id === demo.id) : null
  const isReviewer = role === 'reviewer'
  useThreatLevel(THREAT_ORDER.indexOf(threat.level)) // tint the page like TrustLens' thr()

  const select = (id, scroll = true) => {
    setParams(id ? { item: id } : {}, { replace: true })
    if (scroll) setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const onStart = (kind) => {
    const it = startDemo(kind)
    setDemo({ id: it.id, kind })
    select(it.id)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">{d('eyebrow', lang)}</p>
        <PageHeader title={d('title', lang)} subtitle={d('subtitle', lang)}>
          <button
            type="button"
            onClick={() => {
              resetBoard()
              setDemo(null)
              select(null, false)
            }}
            className={`${btn} bg-white/5 text-muted ring-1 ring-border hover:text-fg`}
          >
            <RotateCcw className="h-4 w-4" /> {d('reset', lang)}
          </button>
        </PageHeader>
      </div>

      <ThreatCard threat={threat} lang={lang} />
      <Stats stats={stats} lang={lang} />
      <DemoCard demo={demo} item={demoItem} isReviewer={isReviewer} onStart={onStart} onSwitchRole={() => setRole('reviewer')} lang={lang} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel side="jarvis" items={jarvis} selectedId={selectedId} freshId={demo?.id} onSelect={select} lang={lang} />
        <Panel side="ultron" items={ultron} selectedId={selectedId} freshId={demo?.id} onSelect={select} lang={lang} />
      </div>

      <div ref={detailRef} className="scroll-mt-20">
        {selected ? (
          <Detail key={selected.id} item={selected} isReviewer={isReviewer} onSwitchRole={() => setRole('reviewer')} lang={lang} />
        ) : (
          <p className="rounded-xl border border-dashed border-border-strong px-4 py-6 text-center text-muted">{d('selectHint', lang)}</p>
        )}
      </div>

      <Card className="border-warning/40">
        <h2 className="text-lg font-semibold text-fg">{d('limitsTitle', lang)}</h2>
        <ul className="mt-3 space-y-2 text-muted">
          {d('limits', lang).map((l) => (
            <li key={l} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
              {l}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-faint">
          {d('sourcesNote', lang)} <Link to="/check" className="font-semibold text-accent underline-offset-4 hover:underline">/check →</Link>
        </p>
      </Card>
    </div>
  )
}
