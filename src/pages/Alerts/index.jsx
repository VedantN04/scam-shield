import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  AlertTriangle, Ban, ExternalLink, Link as LinkIcon, MessageSquare, Phone, PhoneCall, Search, ShieldCheck,
} from 'lucide-react'
import { blockNumber } from '../../store.js'
import { useBlocked, useLang, useReports } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader } from '../../layout/ui.jsx'
import { btnPrimary, btnSecondary, fieldClass, labelClass } from '../../layout/form.js'
import { SCAM_TYPES, formatDate, getScamName, phoneKey, scamTypeOf } from '../../lib/reports.js'

const OFFICIAL_LINKS = [
  { href: 'tel:1930', icon: PhoneCall, label: 'Call 1930 – Cyber Fraud Helpline' },
  { href: 'https://cybercrime.gov.in/', icon: ShieldCheck, label: 'National Cyber Crime Reporting Portal' },
  { href: 'https://sancharsaathi.gov.in/', icon: Phone, label: 'Sanchar Saathi (report fraud calls / SMS)' },
]

const BLOCK_STEPS = {
  Android: [
    'Open the Phone app and go to Recents.',
    'Tap the number and choose Block / Report spam.',
    'Confirm Block to stop calls and messages from it.',
  ],
  iPhone: [
    'Open the Phone app and select Recents.',
    'Tap the (i) icon next to the number.',
    'Scroll down and tap Block Caller.',
  ],
}

/** Group reported phones / UPI IDs (and the user's blocked numbers) into one feed. */
function buildFeed(reports, blocked) {
  const feed = new Map()
  const touch = (key, item, date, scamType, countIt) => {
    const e = feed.get(key) ?? { ...item, count: 0, lastSeen: date, scamType }
    if (countIt) e.count += 1
    if (date && (!e.lastSeen || new Date(date) > new Date(e.lastSeen))) {
      e.lastSeen = date
      e.scamType = scamType || e.scamType
    }
    feed.set(key, e)
  }
  for (const r of reports) {
    if (phoneKey(r.phone)) touch(`phone:${phoneKey(r.phone)}`, { value: r.phone, kind: 'Phone' }, r.createdAt, scamTypeOf(r), true)
    if (r.upiId?.trim()) touch(`upi:${r.upiId.trim().toLowerCase()}`, { value: r.upiId.trim(), kind: 'UPI ID' }, r.createdAt, scamTypeOf(r), true)
  }
  for (const b of blocked) {
    if (phoneKey(b.number)) touch(`phone:${phoneKey(b.number)}`, { value: b.number, kind: 'Phone' }, b.blockedAt, b.scamType || '', false)
  }
  return [...feed.values()].sort((a, b) => new Date(b.lastSeen || 0) - new Date(a.lastSeen || 0))
}

export default function Alerts() {
  const [lang] = useLang()
  const location = useLocation()
  const reports = useReports()
  const blocked = useBlocked()

  const incomingType = location.state?.scamType || ''
  const [phone, setPhone] = useState(location.state?.phone || '')
  const [scamType, setScamType] = useState(SCAM_TYPES.some((s) => s.id === incomingType) ? incomingType : '')
  const [feedback, setFeedback] = useState('')
  const [search, setSearch] = useState('')

  // Arriving from Check's "Block this number" (/alerts#block-number): scroll the block form into view.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])

  const blockedKeys = useMemo(() => new Set(blocked.map((b) => phoneKey(b.number))), [blocked])
  const isBlocked = (p) => Boolean(phoneKey(p)) && blockedKeys.has(phoneKey(p))
  const feed = useMemo(() => buildFeed(reports, blocked), [reports, blocked])

  const q = search.trim().toLowerCase()
  const shownFeed = q
    ? feed.filter((i) => `${i.value} ${i.kind} ${getScamName(i.scamType)}`.toLowerCase().includes(q))
    : feed

  const handleBlock = () => {
    if (!phoneKey(phone)) {
      setFeedback('Enter a phone number first.')
      return
    }
    blockNumber(phone.trim(), scamType ? { scamType } : {})
    setFeedback("Added to Scam Shield's blocklist. Now block it on your phone too (steps below).")
  }

  const warnOthers = () => {
    const what = scamType ? `a ${getScamName(scamType)}` : 'suspicious activity'
    const text = `Scam alert: ${phone.trim()} is linked to ${what}. Never share your OTP, PIN or bank details. Stay alert!`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('alerts', lang)} subtitle="What to do right now, block suspicious numbers, and see what others are reporting." />

      {/* Emergency steps first — the red "I've been scammed" button lands here. */}
      <Card className="border-l-4 border-risk-high">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-risk-high" />
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-risk-high">Lost money? Act fast.</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-navy-700">
              <li>Call <a href="tel:1930" className="font-bold underline">1930</a> immediately. The sooner you report, the better the chance of stopping the money.</li>
              <li>Call your bank / UPI app and ask them to block the transaction and your card if needed.</li>
              <li>File a complaint at <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="font-bold underline">cybercrime.gov.in</a>.</li>
              <li>Keep screenshots, the scammer's number, UPI ID and transaction ID. Don't delete the chat.</li>
            </ol>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href="tel:1930" className="inline-flex items-center gap-2 rounded-full bg-risk-high px-5 py-2.5 font-semibold text-white hover:bg-red-700">
                <PhoneCall className="h-4 w-4" /> Call 1930
              </a>
              <Link to="/report" state={location.state || undefined} className={btnSecondary}>Report it here too</Link>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Block a number */}
        <Card id="block-number" className="scroll-mt-24 lg:col-span-3">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-red-50 p-2.5 text-risk-high"><Ban className="h-6 w-6" /></span>
            <h2 className="text-lg font-bold">Block a suspicious number</h2>
          </div>

          {incomingType && (
            <p className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-sm text-risk-medium">
              <AlertTriangle className="h-4 w-4" /> Detected scam type: <strong>{getScamName(incomingType)}</strong>
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelClass}>Phone number</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setFeedback('') }}
                placeholder="+91XXXXXXXXXX"
                className={fieldClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Scam type</span>
              <select value={scamType} onChange={(e) => setScamType(e.target.value)} className={fieldClass}>
                <option value="">Select scam type</option>
                {SCAM_TYPES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={handleBlock} disabled={isBlocked(phone)} className={btnPrimary}>
              <Ban className="h-4 w-4" /> {isBlocked(phone) ? 'In your blocklist' : 'Block this number'}
            </button>
            <button
              type="button"
              onClick={warnOthers}
              disabled={!phone.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-2.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MessageSquare className="h-4 w-4" /> Warn others on WhatsApp
            </button>
          </div>

          {feedback && <p className="mt-3 text-sm font-medium text-risk-low">{feedback}</p>}

          <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
            Scam Shield can't block calls on your phone. This adds the number to the app's blocklist so the checker
            warns you about it. Block it on your phone too:
          </p>
        </Card>

        {/* Official help */}
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold">Report to the authorities</h2>
          <ul className="mt-2 divide-y divide-navy-100">
            {OFFICIAL_LINKS.map(({ href, icon: Icon, label }) => (
              <li key={href}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="flex items-center gap-3 py-3 text-sm font-medium text-navy-800 hover:text-navy-600"
                >
                  <Icon className="h-5 w-5 shrink-0 text-navy-500" />
                  <span className="flex-1">{label}</span>
                  <ExternalLink className="h-4 w-4 text-navy-300" />
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(BLOCK_STEPS).map(([os, steps]) => (
          <Card key={os}>
            <h3 className="font-bold">Block a number on {os}</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-navy-600">
              {steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </Card>
        ))}
      </div>

      {/* Community feed */}
      <section className="pt-2">
        <h2 className="text-xl font-bold">Scam alert feed</h2>
        <p className="text-navy-500">Numbers and UPI IDs reported by the community, newest first.</p>

        <div className="relative my-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input
            className={`${fieldClass} pl-10`}
            placeholder="Search number, UPI ID or scam type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          {shownFeed.map((item) => (
            <Card key={`${item.kind}-${item.value}`} className="flex items-center gap-4 py-4">
              <span className="rounded-xl bg-navy-50 p-2.5 text-navy-600">
                {item.kind === 'Phone' ? <Phone className="h-5 w-5" /> : <LinkIcon className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-all">{item.value}</p>
                <p className="text-sm text-navy-600">
                  <span className="font-semibold text-navy-500">{item.kind}</span>
                  {item.scamType && <> · {getScamName(item.scamType)}</>}
                </p>
                <p className="text-xs text-navy-400">
                  {item.count ? `${item.count} report${item.count !== 1 ? 's' : ''}` : 'Added by you'} · Last seen {formatDate(item.lastSeen)}
                </p>
              </div>
              {item.kind === 'Phone' &&
                (isBlocked(item.value) ? (
                  <span className="shrink-0 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-risk-high">Blocked</span>
                ) : (
                  <button
                    type="button"
                    className={`${btnSecondary} shrink-0 py-1.5 text-sm`}
                    onClick={() => {
                      setPhone(item.value)
                      setScamType(item.scamType || '')
                      setFeedback('')
                      document.getElementById('block-number')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Block
                  </button>
                ))}
            </Card>
          ))}
          {shownFeed.length === 0 && <Card className="text-center text-navy-500">No matching scam alerts.</Card>}
        </div>
      </section>
    </div>
  )
}
