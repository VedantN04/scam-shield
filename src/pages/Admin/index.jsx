import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { updateReport } from '../../store.js'
import { useLang, useReports, useRole } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader, RiskBadge } from '../../layout/ui.jsx'
import { btnPrimary, fieldClass } from '../../layout/form.js'
import {
  SCAM_TYPES, STATUSES, STATUS_LABELS, amountOf, formatAmount, formatDate, getScamName, messageOf, notesOf,
  phoneKey, priorityOf, scamTypeOf, statusOf,
} from '../../lib/reports.js'
import StatusPill from '../MyReports/StatusPill.jsx'

const smallField = `${fieldClass} py-2 text-sm`

function Stat({ label, value, tone = 'text-navy-900' }) {
  return (
    <Card className="py-4">
      <p className="text-sm text-navy-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tone}`}>{value}</p>
    </Card>
  )
}

function Detail({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold tracking-wide text-navy-400 uppercase">{label}</dt>
      <dd className="break-words text-sm">{value || <span className="text-navy-300">Not provided</span>}</dd>
    </div>
  )
}

function AdminCard({ report, matches }) {
  const [note, setNote] = useState('')
  const status = statusOf(report)
  const priority = priorityOf(report)
  const notes = notesOf(report)

  const addNote = () => {
    const text = note.trim()
    if (!text) return
    updateReport(report.id, { notes: [...notes, { text, at: new Date().toISOString() }] })
    setNote('')
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-navy-400">{report.trackingId || report.id} · {formatDate(report.createdAt)}</p>
          <h2 className="text-lg font-bold">{getScamName(scamTypeOf(report))}</h2>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={status} />
          <RiskBadge risk={priority}>{priority} priority</RiskBadge>
        </div>
      </div>

      {report.description && <p className="mt-3 text-navy-700">{report.description}</p>}
      {messageOf(report) && (
        <blockquote className="mt-3 rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy-700">{messageOf(report)}</blockquote>
      )}

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <Detail label="Category" value={report.category} />
        <Detail label="Amount lost" value={amountOf(report) ? formatAmount(amountOf(report)) : null} />
        <Detail label="Channel" value={report.channel} />
        <Detail label="UPI ID" value={report.upiId} />
        <Detail label="Phone" value={report.phone} />
        <Detail label="URL" value={report.url} />
      </dl>

      {(matches.upi > 0 || matches.phone > 0) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {matches.upi > 0 && (
            <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-risk-medium">
              {matches.upi} other report{matches.upi > 1 ? 's' : ''} share this UPI ID
            </span>
          )}
          {matches.phone > 0 && (
            <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-risk-medium">
              {matches.phone} other report{matches.phone > 1 ? 's' : ''} share this phone
            </span>
          )}
        </div>
      )}

      {notes.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {notes.map((n, i) => (
            <li key={i} className="rounded-lg bg-navy-50 px-3 py-2">
              {n.text} <span className="text-xs text-navy-400">· {formatDate(n.at)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 grid gap-3 border-t border-navy-100 pt-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-navy-700">
          Status
          <select value={status} onChange={(e) => updateReport(report.id, { status: e.target.value })} className={`${smallField} mt-1`}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-700">
          Priority
          <select value={priority} onChange={(e) => updateReport(report.id, { priority: e.target.value })} className={`${smallField} mt-1`}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNote()}
            placeholder="Add a reviewer note…"
            className={smallField}
          />
          <button type="button" onClick={addNote} disabled={!note.trim()} className={`${btnPrimary} shrink-0 py-2 text-sm`}>
            Add note
          </button>
        </div>
      </div>
    </Card>
  )
}

export default function Admin() {
  const [lang] = useLang()
  const [role, setRole] = useRole()
  const reports = useReports()
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  if (role !== 'reviewer') {
    return (
      <Card className="mx-auto max-w-md text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-risk-medium" />
        <h1 className="mt-2 text-xl font-bold">Reviewer access required</h1>
        <p className="mt-1 text-navy-500">This dashboard is only for reviewers.</p>
        <button type="button" onClick={() => setRole('reviewer')} className={`${btnPrimary} mt-4`}>
          Switch to {t('reviewer', lang)} (demo)
        </button>
        <p className="mt-3 text-xs text-navy-400">Demo only. A real app must check reviewer access on a server.</p>
      </Card>
    )
  }

  // How many *other* reports share the same UPI ID / phone.
  const count = (key) => {
    const m = new Map()
    for (const r of reports) {
      const k = key(r)
      if (k) m.set(k, (m.get(k) || 0) + 1)
    }
    return (r) => (key(r) ? m.get(key(r)) - 1 : 0)
  }
  const upiCount = count((r) => r.upiId?.trim().toLowerCase())
  const phoneCount = count((r) => phoneKey(r.phone))

  const filtered = reports.filter(
    (r) => (statusFilter === 'all' || statusOf(r) === statusFilter) && (typeFilter === 'all' || scamTypeOf(r) === typeFilter),
  )

  return (
    <>
      <PageHeader title={t('admin', lang)} subtitle="Review, prioritise and manage submitted reports.">
        <Link to="/defence" className={btnPrimary}>J.A.R.V.I.S. vs U.L.T.R.O.N. review board →</Link>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total reports" value={reports.length} />
        <Stat label="Under review" value={reports.filter((r) => statusOf(r) === 'under_review').length} tone="text-risk-medium" />
        <Stat label="High priority" value={reports.filter((r) => priorityOf(r) === 'high').length} tone="text-risk-high" />
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${smallField} w-auto min-w-44 flex-1`}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={`${smallField} w-auto min-w-44 flex-1`}>
          <option value="all">All scam types</option>
          {SCAM_TYPES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((r) => (
          <AdminCard key={r.id} report={r} matches={{ upi: upiCount(r), phone: phoneCount(r) }} />
        ))}
        {filtered.length === 0 && <Card className="text-center text-navy-500">No matching reports.</Card>}
      </div>
    </>
  )
}
