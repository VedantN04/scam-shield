// Phone that mirrors the hero input and marks it up with the real checker's findings.
import { PhoneIncoming } from 'lucide-react'
import { segmentText } from '../../checker/segments.js'
import { t } from '../../layout/i18n.js'
import { LOOKS_LIKE } from './homeData.js'

const SEVERITY_RANK = { high: 3, medium: 2, low: 1 }
const MARK = {
  high: 'bg-danger/18 text-red-300 decoration-danger',
  medium: 'bg-warning/15 text-amber-100 decoration-warning',
  low: 'bg-white/8 text-fg decoration-muted',
}
const BADGE = { high: 'bg-danger text-white', medium: 'bg-warning text-bg', low: 'bg-muted text-bg' }
const RISK_TONE = { high: 'text-danger', medium: 'text-warning', low: 'text-safe' }
const RING = { high: 'var(--color-danger)', medium: 'var(--color-warning)', low: 'var(--color-safe)' }

/** Number flags in the order their first mark appears, then the rest by weight. */
function numberFlags(result) {
  const order = []
  for (const h of result.highlights) for (const id of h.flagIds) if (!order.includes(id)) order.push(id)
  const flags = [...result.flags].sort((a, b) => {
    const ia = order.indexOf(a.id)
    const ib = order.indexOf(b.id)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || b.weight - a.weight
  })
  return flags.map((f, i) => ({ ...f, n: i + 1 }))
}

function Marked({ text, result, numbered }) {
  const byId = Object.fromEntries(numbered.map((f) => [f.id, f]))
  const seen = new Set()
  return segmentText(text, result.highlights).map((seg, i) => {
    if (!seg.flagIds?.length) return <span key={i}>{seg.text}</span>
    const flags = seg.flagIds.map((id) => byId[id]).filter(Boolean)
    const sev = flags.reduce((s, f) => (SEVERITY_RANK[f.severity] > SEVERITY_RANK[s] ? f.severity : s), 'low')
    const first = flags.find((f) => !seen.has(f.id))
    if (first) seen.add(first.id)
    return (
      <span key={i}>
        <mark className={`rounded-[3px] px-0.5 underline decoration-2 underline-offset-[3px] [overflow-wrap:anywhere] ${MARK[sev]}`}>
          {seg.text}
        </mark>
        {first && (
          <sup className={`ml-0.5 inline-flex h-3.5 min-w-3.5 -translate-y-0.5 items-center justify-center rounded-full px-0.5 align-top text-[9px] leading-none font-bold ${BADGE[sev]}`}>
            {first.n}
          </sup>
        )}
      </span>
    )
  })
}

function UpiRow({ label, value, flagId, flagged, n }) {
  if (!value) return null
  const hot = flagged.has(flagId)
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2 last:border-0">
      <span className="text-xs text-faint">{label}</span>
      <span className={`text-right text-sm font-semibold [overflow-wrap:anywhere] ${hot ? 'text-red-300' : 'text-fg'}`}>
        {hot ? <mark className={`rounded px-0.5 underline decoration-2 underline-offset-[3px] ${MARK.high}`}>{value}</mark> : value}
        {hot && n(flagId) && (
          <sup className={`ml-0.5 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 text-[9px] font-bold ${BADGE.high}`}>{n(flagId)}</sup>
        )}
      </span>
    </div>
  )
}


function Thread({ text, result, numbered, sender, lang }) {
  if (result.type === 'phone') {
    return (
      <div className="flex flex-col items-center px-4 pt-6 pb-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 text-muted">
          <PhoneIncoming className="h-6 w-6" />
        </span>
        <p className="mt-3 text-xs text-faint">{t('incomingCall', lang)}</p>
        <p className="mt-0.5 text-xl font-semibold tracking-wide text-fg">
          {result.parsed?.countryCode && !result.parsed.isIndian ? (
            <>
              <mark className={`rounded px-1 underline decoration-2 underline-offset-4 ${MARK[numbered[0]?.severity] ?? MARK.medium}`}>{result.parsed.countryCode}</mark>
              <sup className={`ml-0.5 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 text-[9px] font-bold ${BADGE[numbered[0]?.severity] ?? BADGE.medium}`}>1</sup>{' '}
              {text.replace(result.parsed.countryCode, '').trim()}
            </>
          ) : (
            text
          )}
        </p>
      </div>
    )
  }

  if (result.type === 'upi' && result.parsed?.pa) {
    const p = result.parsed
    const flagged = new Set(result.flags.map((f) => f.id))
    const n = (id) => numbered.find((f) => f.id === id)?.n
    return (
      <div className="px-4 pt-4 pb-3">
        <p className="text-xs text-faint">{t('payTo', lang)}</p>
        <div className="mt-2 rounded-xl bg-surface-2 px-3.5 py-1.5">
          <UpiRow flagged={flagged} n={n} label={t('payeeName', lang)} value={p.pn} flagId="upi_name_mismatch" />
          <UpiRow flagged={flagged} n={n} label="UPI ID" value={p.pa} flagId="upi_name_mismatch" />
          <UpiRow flagged={flagged} n={n} label={t('amount', lang)} value={p.am ? `₹${p.am}` : null} flagId="upi_prefilled_amount" />
          <UpiRow flagged={flagged} n={n} label={t('note', lang)} value={p.tn} flagId="upi_note_bait" />
        </div>
      </div>
    )
  }

  return (
    <div className="px-3.5 pt-3 pb-3">
      <div className="mb-3 flex items-center gap-2.5 border-b border-border pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-[11px] font-bold text-muted">
          {sender.slice(0, 2).toUpperCase()}
        </span>
        <p className="truncate text-sm font-semibold text-fg">{sender}</p>
      </div>
      <div className="max-h-56 overflow-y-auto rounded-2xl rounded-tl-md bg-surface-2 px-3.5 py-2.5 text-[14px] leading-[1.7] whitespace-pre-wrap text-fg">
        <Marked text={text} result={result} numbered={numbered} />
      </div>
    </div>
  )
}

function Gauge({ score, risk }) {
  const r = 17
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 44 44" className="h-12 w-12 shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--color-border)" strokeWidth="4" />
      <circle
        cx="22" cy="22" r={r} fill="none" stroke={RING[risk]} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(score, 2) / 100)}
        className="transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
      />
      <text x="22" y="22" transform="rotate(90 22 22)" textAnchor="middle" dominantBaseline="central" className="fill-fg text-[13px] font-bold">
        {score}
      </text>
    </svg>
  )
}

const PENDING = { type: 'text', highlights: [], flags: [], score: 0, risk: 'low', pending: true }

export default function LivePreview({ text, result: res, isExample, sender, lang }) {
  const result = res || PENDING
  const numbered = numberFlags(result)
  const typeKey = String(result.scamType || '').replace(/_/g, '-')
  const looksLike = (LOOKS_LIKE[lang] ?? LOOKS_LIKE.en)[typeKey]
  const verdict = result.risk === 'high' ? 'verdictHigh' : result.risk === 'medium' ? 'verdictMedium' : 'verdictLow'

  return (
    <figure className="relative mx-auto w-full max-w-[340px]">
      <div className="rounded-[2.75rem] border border-border-strong bg-[#0d1528] p-2.5 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)]">
        <div className="relative overflow-hidden rounded-[2.2rem] bg-[#080e1a]">
          <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-faint">
            <span>9:41</span>
            <span className="h-5 w-20 rounded-full bg-black" aria-hidden="true" />
            <span>5G</span>
          </div>

          <div className="relative" aria-live="polite">
            {/* The one bit of motion: a scan beam each time the message changes */}
            <div key={text} className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 animate-scan" aria-hidden="true">
              <div className="h-full bg-gradient-to-b from-transparent via-scan-violet/10 to-accent/15" />
              <div className="h-px bg-scan opacity-90 shadow-[0_0_12px_rgb(34_211_238/0.8)]" />
            </div>
            <Thread text={text} result={result} numbered={numbered} sender={sender} lang={lang} />
          </div>

          {/* Verdict card, styled like a system warning */}
          <div className="mx-2.5 mb-2.5 rounded-[1.4rem] border border-border bg-surface px-4 py-3.5">
            <div className="flex items-center gap-3">
              <Gauge score={result.score} risk={result.risk} />
              <div className="min-w-0">
                <p className={`type-display text-xl leading-tight ${result.pending ? 'text-faint' : RISK_TONE[result.risk]}`}>
                  {result.pending ? 'Scam Shield' : t(verdict, lang)}
                </p>
                <p className="text-xs text-muted">
                  {looksLike || 'Scam Shield'}
                </p>
              </div>
            </div>
            {result.pending ? (
              <p className="mt-2 text-[13px] text-muted">…</p>
            ) : numbered.length > 0 ? (
              <ol className="mt-3 space-y-2">
                {numbered.slice(0, 3).map((f) => (
                  <li key={f.id} className="flex gap-2.5 text-[13px] leading-snug">
                    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${BADGE[f.severity] ?? BADGE.low}`}>
                      {f.n}
                    </span>
                    <span>
                      <span className="font-semibold text-fg">{f.label}</span>
                      <span className="line-clamp-2 block text-muted">{f.detail || f.explanation}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
            {!result.pending && numbered.length > 3 && (
              <p className="mt-2 pl-6.5 text-xs text-faint">+{numbered.length - 3} {t('moreFlags', lang)}</p>
            )}
            {!result.pending && numbered.length === 0 && (
              <p className="mt-2 text-[13px] text-muted">{t('verdictLowNote', lang)}</p>
            )}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-faint">
        {t(isExample ? 'exampleCaption' : 'yourCaption', lang)}
      </figcaption>
    </figure>
  )
}
