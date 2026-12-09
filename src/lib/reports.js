// Shared report helpers: scam types, statuses, priority and field accessors.
// Shared Report fields: scamType, messageText, amountLost, notes [{ text, at }],
// plus upiId, phone, url, description, category, status, priority, trackingId.
// Seed reports use the older names `type` / `message`, so read through the accessors below.

// Reports made on this device are tagged with this so My Reports can find them.
export const LOCAL_REPORTER = 'this-device'

// Shared scam type ids (hyphenated). The checker uses underscores (job_task); normScamId converts.
// `name` = English (what selects and Admin show); `labels` = en / hi / mr.
export const SCAM_TYPES = [
  { id: 'kyc', name: 'KYC Update Scam', labels: { en: 'KYC Update Scam', hi: 'KYC अपडेट धोखाधड़ी', mr: 'KYC अपडेट फसवणूक' } },
  { id: 'electricity', name: 'Electricity Disconnection Scam', labels: { en: 'Electricity Disconnection Scam', hi: 'बिजली कनेक्शन काटने की धोखाधड़ी', mr: 'वीज जोडणी तोडण्याची फसवणूक' } },
  { id: 'digital-arrest', name: 'Digital Arrest Scam', labels: { en: 'Digital Arrest Scam', hi: 'डिजिटल अरेस्ट धोखाधड़ी', mr: 'डिजिटल अरेस्ट फसवणूक' } },
  { id: 'job-task', name: 'Fake Job / Task Scam', labels: { en: 'Fake Job / Task Scam', hi: 'नकली नौकरी / टास्क धोखाधड़ी', mr: 'बनावट नोकरी / टास्क फसवणूक' } },
  { id: 'upi-refund', name: 'UPI Refund / Payment Scam', labels: { en: 'UPI Refund / Payment Scam', hi: 'UPI रिफंड / भुगतान धोखाधड़ी', mr: 'UPI परतावा / पेमेंट फसवणूक' } },
  { id: 'phishing', name: 'Phishing / Fake Link Scam', labels: { en: 'Phishing / Fake Link Scam', hi: 'फ़िशिंग / नकली लिंक धोखाधड़ी', mr: 'फिशिंग / बनावट लिंक फसवणूक' } },
  { id: 'device-security', name: 'Device / Account Hacked', labels: { en: 'Device / Account Hacked', hi: 'डिवाइस / खाता हैक', mr: 'डिव्हाइस / खाते हॅक' } },
  { id: 'customer-care', name: 'Fake Customer Care Scam', labels: { en: 'Fake Customer Care Scam', hi: 'नकली कस्टमर केयर धोखाधड़ी', mr: 'बनावट कस्टमर केअर फसवणूक' } },
  { id: 'loan-app', name: 'Loan App Harassment', labels: { en: 'Loan App Harassment', hi: 'लोन ऐप उत्पीड़न', mr: 'लोन ॲप छळ' } },
  { id: 'sextortion', name: 'Sextortion / Blackmail', labels: { en: 'Sextortion / Blackmail', hi: 'सेक्सटॉर्शन / ब्लैकमेल', mr: 'सेक्सटॉर्शन / ब्लॅकमेल' } },
  { id: 'investment', name: 'Investment / Crypto Doubling Scam', labels: { en: 'Investment / Crypto Doubling Scam', hi: 'निवेश / क्रिप्टो डबलिंग धोखाधड़ी', mr: 'गुंतवणूक / क्रिप्टो दुप्पट फसवणूक' } },
  { id: 'lottery', name: 'Lottery / Prize Scam', labels: { en: 'Lottery / Prize Scam', hi: 'लॉटरी / इनाम धोखाधड़ी', mr: 'लॉटरी / बक्षीस फसवणूक' } },
  { id: 'delivery', name: 'Fake Delivery Fee Scam', labels: { en: 'Fake Delivery Fee Scam', hi: 'नकली डिलीवरी शुल्क धोखाधड़ी', mr: 'बनावट डिलिव्हरी शुल्क फसवणूक' } },
]

/** 'job_task' / 'Job-Task' -> 'job-task' (shared id). */
export const normScamId = (id) => (id ? String(id).trim().toLowerCase().replace(/_/g, '-') : '')

const findType = (id) => SCAM_TYPES.find((s) => s.id === normScamId(id))

export const isScamType = (id) => Boolean(findType(id))

/** English name (used by selects, Admin, Alerts, My Reports). Unknown ids are shown as-is. */
export const getScamName = (id) => findType(id)?.name || id || 'Unknown'

/** Localized name: getScamLabel('phishing', 'hi'). Falls back to English, then the raw id. */
export const getScamLabel = (id, lang = 'en') => {
  const t = findType(id)
  return t ? t.labels[lang] || t.name : id || 'Unknown'
}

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
