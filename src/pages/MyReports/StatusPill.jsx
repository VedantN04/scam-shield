import { STATUS_LABELS } from '../../lib/reports.js'

const STATUS_STYLES = {
  submitted: 'bg-navy-100 text-navy-700',
  under_review: 'bg-amber-50 text-risk-medium',
  action_taken: 'bg-teal-50 text-teal-700',
  closed: 'bg-green-50 text-risk-low',
}

export default function StatusPill({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
