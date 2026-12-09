// Home page data helpers (read-only views over the store data).

export const SCAM_NAMES = {
  kyc: 'KYC update scam',
  electricity: 'Electricity bill scam',
  'digital-arrest': 'Digital arrest scam',
  'job-task': 'Fake job / task scam',
  'upi-refund': 'UPI refund scam',
}

const scamTypeOf = (r) => r?.scamType ?? r?.type ?? ''
const phoneKey = (p) => String(p ?? '').replace(/\D/g, '').slice(-10)

export function homeStats(reports, blocked) {
  return {
    reports: reports.length,
    blocked: blocked.length,
    types: new Set(reports.map(scamTypeOf).filter(Boolean)).size,
    languages: 4, // English, Hindi, Marathi, Hinglish
  }
}

/** The most-reported phone numbers / UPI IDs. */
export function trendingAlerts(reports, limit = 3) {
  const groups = new Map()
  const add = (key, value, kind, r) => {
    const g = groups.get(key) ?? { value, kind, count: 0, types: new Map(), lastSeen: null }
    g.count += 1
    const st = scamTypeOf(r)
    if (st) g.types.set(st, (g.types.get(st) || 0) + 1)
    if (r.createdAt && (!g.lastSeen || r.createdAt > g.lastSeen)) g.lastSeen = r.createdAt
    groups.set(key, g)
  }
  for (const r of reports) {
    if (phoneKey(r.phone)) add(`p:${phoneKey(r.phone)}`, r.phone, 'phone', r)
    if (r.upiId?.trim()) add(`u:${r.upiId.trim().toLowerCase()}`, r.upiId.trim(), 'upi', r)
  }
  return [...groups.values()]
    .sort((a, b) => b.count - a.count || String(b.lastSeen).localeCompare(String(a.lastSeen)))
    .slice(0, limit)
    .map((g) => ({
      ...g,
      scamType: [...g.types.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '',
    }))
}

export const EXAMPLES = [
  {
    label: 'KYC SMS',
    text: 'Dear customer, your SBI account KYC will be blocked today. Update immediately: http://sbi-kyc-update.in/verify',
  },
  {
    label: 'Fake refund QR',
    text: 'upi://pay?pa=sbi.refund.demo@demo.invalid&pn=SBI%20Refund&am=499.00&cu=INR&tn=Demo%20refund%20claim',
  },
  {
    label: 'Unknown +92 call',
    text: '+92 301 2345678',
  },
]
