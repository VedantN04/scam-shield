// Home page data helpers (read-only views over the store data).

/** Plural phrases for sentences like "linked to KYC update scams". */
export const SCAM_PHRASES = {
  kyc: 'KYC update scams',
  electricity: 'electricity bill scams',
  'digital-arrest': 'digital arrest scams',
  'job-task': 'fake job and task scams',
  'upi-refund': 'UPI refund scams',
}

export const SCAM_NAMES = {
  kyc: 'KYC update scam',
  electricity: 'Electricity bill scam',
  'digital-arrest': 'Digital arrest scam',
  'job-task': 'Fake job / task scam',
  'upi-refund': 'UPI refund scam',
}

/** Verdict subtitle in the phone, per language. */
export const LOOKS_LIKE = {
  en: { kyc: 'Looks like a KYC update scam', electricity: 'Looks like an electricity bill scam', 'digital-arrest': 'Looks like a digital arrest scam', 'job-task': 'Looks like a fake job or task scam', 'upi-refund': 'Looks like a UPI refund scam' },
  hi: { kyc: 'KYC अपडेट स्कैम जैसा लगता है', electricity: 'बिजली बिल स्कैम जैसा लगता है', 'digital-arrest': 'डिजिटल अरेस्ट स्कैम जैसा लगता है', 'job-task': 'नकली जॉब या टास्क स्कैम जैसा लगता है', 'upi-refund': 'UPI रिफंड स्कैम जैसा लगता है' },
  mr: { kyc: 'KYC अपडेट फसवणुकीसारखे दिसते', electricity: 'वीज बिल फसवणुकीसारखे दिसते', 'digital-arrest': 'डिजिटल अरेस्ट फसवणुकीसारखे दिसते', 'job-task': 'बनावट नोकरी किंवा टास्क फसवणुकीसारखे दिसते', 'upi-refund': 'UPI रिफंड फसवणुकीसारखे दिसते' },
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
    sender: 'VM-SBIUPD',
    text: 'Aapka KYC band ho jayega, abhi link pe click karein: http://sbi-kyc-verify.in/update. 24 ghante me update nahi kiya to account block ho jayega.',
  },
  {
    label: 'Fake refund QR',
    sender: 'QR code',
    text: 'upi://pay?pa=sbi.refund.demo@demo.invalid&pn=SBI%20Refund&am=499.00&cu=INR&tn=Demo%20refund%20claim',
  },
  {
    label: 'Unknown +92 call',
    sender: 'Call',
    text: '+92 301 2345678',
  },
]

/** Shown in the phone until the user types something. */
export const SPECIMEN = EXAMPLES[0]
