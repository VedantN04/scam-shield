import { useState } from 'react'
import { Link } from 'react-router-dom'
import { segmentText } from '../../checker/index.js'
import { Card, RiskBadge } from '../../layout/ui.jsx'
import { sendForHumanReview } from '../../lib/reviewActions.js'
import { s, scamTypeLabel, typeAdvice } from './strings.js'

const RISK_COLOR = { high: 'var(--color-risk-high)', medium: 'var(--color-risk-medium)', low: 'var(--color-risk-low)' }
const RISK_PANEL = {
  high: 'bg-red-50 ring-red-200',
  medium: 'bg-amber-50 ring-amber-200',
  low: 'bg-green-50 ring-green-200',
}
const SEV_DOT = { high: 'bg-risk-high', medium: 'bg-risk-medium', low: 'bg-navy-300' }
const SEV_MARK = {
  high: 'bg-red-100 text-red-950 decoration-risk-high',
  medium: 'bg-amber-100 text-amber-950 decoration-risk-medium',
  low: 'bg-navy-100 text-navy-900 decoration-navy-300',
}
const SEV_RANK = { high: 3, medium: 2, low: 1 }

function ScoreRing({ score, risk }) {
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-28 w-28 shrink-0" role="img" aria-label={`${score} / 100`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="9" className="text-white/70" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={RISK_COLOR[risk]}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(Math.max(score, 2) / 100) * c} ${c}`}
          className="transition-[stroke-dasharray] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold leading-none" style={{ color: RISK_COLOR[risk] }}>
          {score}
        </span>
        <span className="text-xs text-navy-500">/ 100</span>
      </div>
    </div>
  )
}

function Highlighted({ result, flagsById, active, lang }) {
  const segs = segmentText(result.input, result.highlights)
  return (
    <p className="whitespace-pre-wrap [overflow-wrap:anywhere] rounded-xl bg-navy-50 p-4 text-[15px] leading-relaxed text-navy-800">
      {segs.map((seg, i) => {
        if (!seg.flagIds) return <span key={i}>{seg.text}</span>
        const flags = seg.flagIds.map((id) => flagsById[id]).filter(Boolean)
        const sev = flags.reduce((best, f) => (SEV_RANK[f.severity] > SEV_RANK[best] ? f.severity : best), 'low')
        const isActive = active && seg.flagIds.includes(active)
        return (
          <mark
            key={i}
            title={flags.map((f) => f.label).join(' · ')}
            className={`rounded px-0.5 underline decoration-2 underline-offset-4 transition ${SEV_MARK[sev]} ${
              isActive ? 'ring-2 ring-navy-700' : active ? 'opacity-50' : ''
            }`}
          >
            {seg.text}
          </mark>
        )
      })}
      {!result.highlights.length && <span className="sr-only">{s('noFlags', lang)}</span>}
    </p>
  )
}

function FlagItem({ flag, onHover }) {
  return (
    <li
      className="flex gap-3 rounded-xl p-3 transition hover:bg-navy-50"
      onMouseEnter={() => onHover(flag.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(flag.id)}
      onBlur={() => onHover(null)}
      tabIndex={flag.matches.length ? 0 : undefined}
    >
      <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${SEV_DOT[flag.severity]}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-semibold text-navy-900">{flag.label}</p>
          <span className="shrink-0 text-xs font-semibold tabular-nums text-navy-500">+{flag.weight}</span>
        </div>
        <p className="text-sm text-navy-600 [overflow-wrap:anywhere]">{flag.explanation}</p>
        {flag.detail && <p className="mt-1 text-sm text-navy-500 italic [overflow-wrap:anywhere]">{flag.detail}</p>}
      </div>
    </li>
  )
}

function DetailRow({ label, value, mono }) {
  if (value == null || value === '') return null
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="shrink-0 text-navy-500">{label}</dt>
      <dd className={`min-w-0 text-right font-medium text-navy-900 [overflow-wrap:anywhere] ${mono ? 'font-mono text-[13px]' : ''}`}>{value}</dd>
    </div>
  )
}

function Details({ result, lang }) {
  const p = result.parsed
  if (!p) return null
  let rows = null
  if (result.type === 'upi') {
    rows = (
      <>
        <DetailRow label={s('payee', lang)} value={p.pn} />
        <DetailRow label={s('upiId', lang)} value={p.pa} mono />
        <DetailRow label={s('amount', lang)} value={p.am ? `₹${Number(p.am).toLocaleString('en-IN')}` : null} />
        <DetailRow label={s('note', lang)} value={p.tn} />
        <DetailRow label={s('reports', lang)} value={p.reportCount || null} />
      </>
    )
  } else if (result.type === 'phone') {
    rows = (
      <>
        <DetailRow label={s('number', lang)} value={p.normalized} mono />
        <DetailRow label={s('reports', lang)} value={p.reportCount || null} />
      </>
    )
  } else if (result.type === 'url') {
    rows = (
      <>
        <DetailRow label={s('website', lang)} value={p.hostname} mono />
        <DetailRow label={s('official', lang)} value={p.closestBrand ? `${p.closestBrand.name} — ${p.closestBrand.domain}` : null} />
      </>
    )
  }
  if (!rows) return null
  return (
    <Card>
      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-navy-500">{s('details', lang)}</h3>
      <dl className="divide-y divide-navy-100">{rows}</dl>
    </Card>
  )
}

function SimilarReports({ items, lang }) {
  if (!items.length) return null
  return (
    <Card>
      <h3 className="mb-3 font-semibold text-navy-900">{s('similar', lang)}</h3>
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id} className="rounded-xl bg-navy-50 p-3">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
              {r.scamType && <span className="font-semibold text-navy-800">{scamTypeLabel(r.scamType, lang)}</span>}
              <span className="rounded-full bg-white px-2 py-0.5 font-medium text-navy-600 ring-1 ring-navy-100">
                {s(`match_${r.matchedOn}`, lang)}
                {r.matchedOn === 'text' ? ` · ${Math.round(r.similarity * 100)}%` : ''}
              </span>
              {r.reportedAt && (
                <span className="text-navy-500">{new Date(r.reportedAt).toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`)}</span>
              )}
            </div>
            <p className="line-clamp-2 text-sm text-navy-700 [overflow-wrap:anywhere]">{r.messageText}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Expandable score breakdown: every rule that fired, its points, and the total (= the score). */
function ScoreBreakdown({ result, lang }) {
  const sum = result.flags.reduce((n, f) => n + f.weight, 0)
  return (
    <details className="group card p-0!">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-fg [&::-webkit-details-marker]:hidden">
        <span>{s('calcTitle', lang)}</span>
        <span className="flex items-center gap-2 text-sm font-medium text-muted">
          <span className="tabular-nums">
            {result.score} / 100
          </span>
          <span className="transition group-open:rotate-180" aria-hidden="true">▾</span>
        </span>
      </summary>
      <div className="border-t border-border px-5 pt-3 pb-5">
        {result.flags.length ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-faint">
                <th className="py-2 font-semibold">{s('calcRule', lang)}</th>
                <th className="py-2 text-right font-semibold">{s('calcPoints', lang)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.flags.map((f) => (
                <tr key={f.id}>
                  <td className="py-2 pr-4">
                    <span className="text-fg">{f.label}</span>{' '}
                    <code className="ml-1 rounded bg-navy-50 px-1.5 py-0.5 font-mono text-[11px] text-faint">{f.id}</code>
                  </td>
                  <td className="py-2 text-right font-semibold tabular-nums text-fg">+{f.weight}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border-strong">
                <td className="pt-3 font-semibold text-fg">
                  {s('calcTotal', lang)}
                  {sum > 100 && (
                    <span className="ml-2 text-xs font-normal text-muted">
                      ({sum} → {s('calcCapped', lang)})
                    </span>
                  )}
                </td>
                <td className="pt-3 text-right text-lg font-bold tabular-nums" style={{ color: RISK_COLOR[result.risk] }}>
                  {result.score}
                </td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <p className="text-sm text-muted">{s('calcNone', lang)}</p>
        )}
        <p className="mt-3 text-xs text-faint">{s('calcScale', lang)}</p>
      </div>
    </details>
  )
}

/**
 * @param {{ result: object, lang: string, isBlocked: boolean, onBlock: () => void, onReport: () => void }} props
 */
/** No rule matched: say so plainly, explain the limit, give general steps and two ways forward. Never "safe". */
function Unmatched({ result, lang, onReport }) {
  const [sent, setSent] = useState(null) // null | 'ok' | 'error'
  const send = () => {
    try {
      sendForHumanReview(result.input)
      setSent('ok')
    } catch {
      setSent('error')
    }
  }
  return (
    <div className="space-y-4" aria-live="polite">
      <section className="flex flex-col gap-5 rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200 sm:flex-row sm:items-start">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-warning text-3xl font-extrabold text-warning" aria-hidden="true">?</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <RiskBadge risk="medium">{s('unmatchedBadge', lang)}</RiskBadge>
            <span className="text-xs font-medium text-navy-500">
              {s('detected', lang)}: {s(`type_${result.type}`, lang)}
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-navy-900">{s('unmatchedTitle', lang)}</p>
          <p className="mt-1 text-navy-600">{s('unmatchedBody', lang)}</p>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <h3 className="mb-2 font-semibold text-navy-900">{s('whatToDo', lang)}</h3>
          <ul className="space-y-2 text-navy-700">
            {s('unmatchedSteps', lang).map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </Card>
        <aside className="flex flex-col gap-2">
          <button type="button" onClick={onReport} className="rounded-full bg-navy-900 px-4 py-2.5 font-semibold text-white transition hover:bg-navy-800">
            {s('reportToLearn', lang)}
          </button>
          <button
            type="button"
            onClick={send}
            disabled={sent === 'ok'}
            className="rounded-full bg-white px-4 py-2.5 font-semibold text-navy-900 ring-1 ring-navy-200 transition hover:bg-navy-50 disabled:cursor-default disabled:opacity-60"
          >
            {sent === 'ok' ? `✓ ${s('sendReview', lang)}` : s('sendReview', lang)}
          </button>
          {sent === 'ok' && (
            <p className="text-sm text-navy-700">
              {s('sentReview', lang)}{' '}
              <Link to="/defence" className="font-semibold underline underline-offset-2">{s('openBoard', lang)}</Link>
            </p>
          )}
          {sent === 'error' && <p className="text-sm text-risk-high">{s('sendFailed', lang)}</p>}
          <p className="mt-2 text-xs text-navy-500">{s('disclaimer', lang)}</p>
        </aside>
      </div>
    </div>
  )
}

export default function Result(props) {
  if (props.result.matched === false) return <Unmatched {...props} />
  return <Matched {...props} />
}

function Matched({ result, lang, isBlocked, onBlock, onReport }) {
  const [active, setActive] = useState(null)
  const flagsById = Object.fromEntries(result.flags.map((f) => [f.id, f]))
  const { risk } = result
  const typeLabel = scamTypeLabel(result.scamType, lang)
  const todo = typeAdvice(result.scamType, lang) || (risk === 'high' ? s('do_high', lang) : risk === 'medium' ? s('do_medium', lang) : null)

  return (
    <div className="space-y-4" aria-live="polite">
      {/* Verdict */}
      <section className={`flex flex-col gap-5 rounded-2xl p-5 ring-1 sm:flex-row sm:items-center ${RISK_PANEL[risk]}`}>
        <ScoreRing score={result.score} risk={risk} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <RiskBadge risk={risk}>{s(`risk_${risk}`, lang)}</RiskBadge>
            <span className="text-xs font-medium text-navy-500">
              {s('detected', lang)}: {s(`type_${result.type}`, lang)}
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-navy-900">{s(`verdict_${risk}`, lang)}</p>
          {typeLabel && (
            <p className="mt-0.5 text-navy-600">
              {s('likelyType', lang)}: <span className="font-semibold text-navy-800">{typeLabel}</span>
            </p>
          )}
          {risk === 'low' && <p className="mt-2 text-sm text-navy-600">{s('lowNote', lang)}</p>}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          {/* Highlighted input (messages and links only — UPI/phone highlights are on the raw string, still useful) */}
          {result.highlights.length > 0 && (
            <Card>
              <h3 className="mb-3 font-semibold text-navy-900">{s('highlighted', lang)}</h3>
              <Highlighted result={result} flagsById={flagsById} active={active} lang={lang} />
            </Card>
          )}

          <Card>
            <h3 className="mb-1 font-semibold text-navy-900">{s('whyFlagged', lang)}</h3>
            {result.flags.length ? (
              <ul className="-mx-3 divide-y divide-navy-100">
                {result.flags.map((f) => (
                  <FlagItem key={f.id} flag={f} onHover={setActive} />
                ))}
              </ul>
            ) : (
              <p className="py-2 text-navy-500">{s('noFlags', lang)}</p>
            )}
          </Card>

          <ScoreBreakdown result={result} lang={lang} />

          <SimilarReports items={result.similarReports} lang={lang} />
        </div>

        <aside className="min-w-0 space-y-4">
          {todo && (
            <Card className="ring-2 ring-navy-900/10">
              <h3 className="mb-2 font-semibold text-navy-900">{s('whatToDo', lang)}</h3>
              <ul className="space-y-2 text-sm text-navy-700">
                {todo.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Details result={result} lang={lang} />

          <div className="flex flex-col gap-2">
            {result.type === 'phone' && (
              <button
                type="button"
                onClick={onBlock}
                disabled={isBlocked}
                className="rounded-full bg-navy-900 px-4 py-2.5 font-semibold text-white transition hover:bg-navy-800 disabled:cursor-default disabled:bg-navy-200 disabled:text-navy-600"
              >
                {isBlocked ? `✓ ${s('blocked', lang)}` : s('blockNumber', lang)}
              </button>
            )}
            {risk !== 'low' && (
              <button
                type="button"
                onClick={onReport}
                className="rounded-full bg-white px-4 py-2.5 font-semibold text-navy-900 ring-1 ring-navy-200 transition hover:bg-navy-50"
              >
                {s('reportThis', lang)}
              </button>
            )}
            {risk === 'high' && (
              <Link
                to="/alerts"
                className="rounded-full px-4 py-2.5 text-center font-semibold text-risk-high transition hover:bg-red-50"
              >
                {s('scammedHelp', lang)} →
              </Link>
            )}
          </div>

          <p className="text-xs text-navy-500">{s('disclaimer', lang)}</p>
        </aside>
      </div>
    </div>
  )
}
