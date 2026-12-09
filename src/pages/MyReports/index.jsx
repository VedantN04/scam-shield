import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, FileText, MessageSquare, Search } from 'lucide-react'
import { useLang, useReports } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader } from '../../layout/ui.jsx'
import { btnPrimary, fieldClass } from '../../layout/form.js'
import {
  LOCAL_REPORTER, STATUSES, STATUS_LABELS, amountOf, formatAmount, formatDate, getScamName, notesOf, scamTypeOf, statusOf,
} from '../../lib/reports.js'
import StatusPill from './StatusPill.jsx'

function Timeline({ status }) {
  const current = STATUSES.indexOf(status)
  return (
    <ol className="relative my-4 grid grid-cols-4">
      <div className="absolute top-2.5 right-[12.5%] left-[12.5%] h-0.5 bg-navy-100" aria-hidden="true" />
      <div
        className="absolute top-2.5 left-[12.5%] h-0.5 bg-navy-700 transition-all"
        style={{ width: `${(current / (STATUSES.length - 1)) * 75}%` }}
        aria-hidden="true"
      />
      {STATUSES.map((step, i) => {
        const done = i <= current
        return (
          <li key={step} className="relative flex flex-col items-center gap-1.5 text-center">
            <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${done ? 'border-navy-700 bg-navy-700 text-white' : 'border-navy-200 bg-white'}`}>
              {i < current && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span className={`text-xs ${done ? 'font-semibold text-navy-800' : 'text-navy-400'}`}>{STATUS_LABELS[step]}</span>
          </li>
        )
      })}
    </ol>
  )
}

function ReportCard({ report }) {
  const status = statusOf(report)
  const notes = notesOf(report)
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-navy-400">TRACKING ID</p>
          <p className="text-lg font-bold">{report.trackingId || report.id}</p>
        </div>
        <StatusPill status={status} />
      </div>

      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <div><dt className="inline text-navy-500">Scam type: </dt><dd className="inline font-medium">{getScamName(scamTypeOf(report))}</dd></div>
        {report.category && <div><dt className="inline text-navy-500">Category: </dt><dd className="inline font-medium">{report.category}</dd></div>}
        <div><dt className="inline text-navy-500">Amount lost: </dt><dd className="inline font-medium">{formatAmount(amountOf(report))}</dd></div>
        <div><dt className="inline text-navy-500">Submitted: </dt><dd className="inline font-medium">{formatDate(report.createdAt)}</dd></div>
      </dl>

      <Timeline status={status} />

      <h3 className="mt-2 text-sm font-semibold text-navy-800">Reviewer notes</h3>
      {notes.length ? (
        <ul className="mt-2 space-y-2">
          {notes.map((note, i) => (
            <li key={i} className="flex gap-3 rounded-xl bg-navy-50 p-3 text-sm">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-navy-500" />
              <div>
                <p>{note.text}</p>
                <p className="text-xs text-navy-400">{formatDate(note.at)}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-navy-400">No reviewer notes yet.</p>
      )}
    </Card>
  )
}

export default function MyReports() {
  const [lang] = useLang()
  const reports = useReports()
  const [search, setSearch] = useState('')

  const q = search.trim().toLowerCase()
  // Your own reports; a tracking-ID search also finds any report by its ID.
  const shown = q
    ? reports.filter((r) => String(r.trackingId || r.id).toLowerCase().includes(q))
    : reports.filter((r) => r.reportedBy === LOCAL_REPORTER)

  return (
    <>
      <PageHeader title={t('myReports', lang)} subtitle="Track your complaints and reviewer updates." />

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input
          className={`${fieldClass} pl-10`}
          placeholder="Search by tracking ID (e.g. SS-2026-1234)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {shown.length === 0 ? (
        <Card className="text-center">
          <FileText className="mx-auto h-10 w-10 text-navy-300" />
          <p className="mt-2 font-semibold">{q ? 'No report with that tracking ID' : "You haven't reported anything yet"}</p>
          <Link to="/report" className={`${btnPrimary} mt-4`}>Submit a report</Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {shown.map((r) => <ReportCard key={r.id} report={r} />)}
        </div>
      )}
    </>
  )
}
