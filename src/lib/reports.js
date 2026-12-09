// Shared report helpers: scam types, statuses, priority and field accessors.
// Shared Report fields: scamType, messageText, amountLost, notes [{ text, at }],
// plus upiId, phone, url, description, category, status, priority, trackingId.
// Seed reports use the older names `type` / `message`, so read through the accessors below.

// Reports made on this device are tagged with this so My Reports can find them.
export const LOCAL_REPORTER = 'this-device'

export const SCAM_TYPES = [
  { id: 'kyc', name: 'KYC Update Scam' },
  { id: 'electricity', name: 'Electricity Disconnection Scam' },
  { id: 'digital-arrest', name: 'Digital Arrest Scam' },
  { id: 'job-task', name: 'Fake Job / Task Scam' },
  { id: 'upi-refund', name: 'UPI Refund / Payment Scam' },
]

export const getScamName = (id) => SCAM_TYPES.find((s) => s.id === id)?.name || id || 'Unknown'

export const STATUSES = ['submitted', 'under_review', 'action_taken', 'closed']

export const STATUS_LABELS = {
  submitted: 'Submitted',
  under_review: 'Under review',
  action_taken: 'Action taken',
  closed: 'Closed',
}

// Seeds use 'unverified'; anything unknown counts as just submitted.
export const statusOf = (r) => (STATUSES.includes(r?.status) ? r.status : 'submitted')

export const scamTypeOf = (r) => r?.scamType ?? r?.type ?? ''
export const messageOf = (r) => r?.messageText ?? r?.message ?? ''
export const notesOf = (r) => (Array.isArray(r?.notes) ? r.notes : [])
export const amountOf = (r) => Number(r?.amountLost) || 0

export function getPriority(amountLost, scamType) {
  if (Number(amountLost) >= 10000 || scamType === 'digital-arrest') return 'high'
  if (Number(amountLost) > 0) return 'medium'
  return 'low'
}
export const priorityOf = (r) => r?.priority || getPriority(amountOf(r), scamTypeOf(r))

/** Compare phones by their last 10 digits, so "+91-98765 43210" matches "9876543210". */
export const phoneKey = (p) => String(p ?? '').replace(/\D/g, '').slice(-10)

export const formatDate = (date) => (date ? new Date(date).toLocaleString('en-IN') : '—')
export const formatAmount = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`
