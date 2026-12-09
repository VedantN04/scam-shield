// Bridge between Anaisha's TrustLens front end (public/trustlens/app.js, vanilla JS) and our backend
// (src/checker, store.js, src/lib). Pure functions only — main.js wires them to the real store.
//
// TrustLens shapes:
//   flag   { id, w, t, why, tip, ev: string[], rid }   (rid = our rule id)
//   result { fs: flag[], marks: [start, end][] }
//   report { id, category, description, content, riskScore, status, priority, state, createdAt (ms),
//            notes: [{ at (ms), author, text }], auto?, review?, rq?, flags?, family?, disputed?, amountLost?, _id }
import { analyzeSync, detectType } from '../checker/index.js'
import { CRITICAL_RULES } from '../checker/flags.js'
import { LOCAL_REPORTER, getPriority, messageOf, normScamId } from '../lib/reports.js'

// ---------- engine ----------

/**
 * Our rule id -> TrustLens family id, so its Scam DNA (FAM), red/green verdict (CRIT) and link X-ray
 * keep working. Ids TrustLens doesn't know are given new ids that app.js adds to FAM / CRIT.
 */
export const TL_ID = {
  otp_request: 'credentials',
  pin_to_receive: 'qr',
  threat: 'threat',
  urgency: 'urgency',
  reward: 'money',
  link_in_message: 'link',
  http_link: 'nohttps',
  ip_link: 'ip',
  at_symbol: 'userinfo',
  punycode: 'punycode',
  suspicious_tld: 'tld',
  shortener: 'shortener',
  brand_impersonation: 'brand',
  lookalike_domain: 'lookalike',
  upi_name_mismatch: 'upi-bait',
  upi_note_bait: 'upi-note',
  upi_prefilled_amount: 'upi-amount',
  upi_random_vpa: 'upi-handle',
  upi_reported: 'reported',
  advance_fee: 'job',
  task_bait: 'task',
  similar_report: 'reported',
  phone_reported: 'reported',
  phone_blocked: 'blocked',
  phone_foreign_code: 'foreign',
  phone_telemarketing: 'telemarketing',
  phone_invalid: 'invalid-number',
  // src/checker/extraRules.js
  device_compromise: 'malware',
  remote_access: 'remote',
  account_takeover: 'account',
  money_lost: 'lost',
  fake_customer_care: 'care',
  loan_harassment: 'loanapp',
  sextortion: 'sextortion',
  investment_doubling: 'invest',
  lottery_prize: 'lottery',
  delivery_fee: 'parcel',
  id_update: 'kyc',
  pressured_request: 'pressure', // src/checker/context.js
}

/** "Tip" line on each TrustLens flag card. */
export const TIPS = {
  otp_request: 'Never share an OTP, PIN or CVV with anyone, including “bank staff”.',
  pin_to_receive: 'You never enter a PIN to receive money. Decline the request.',
  threat: 'Threats are pressure. Check with the company through its official app or number.',
  urgency: 'Pause. Real organisations give you time.',
  reward: 'If you did not enter a contest, you did not win. Never pay a fee to claim money.',
  link_in_message: 'Do not open links from unexpected messages. Type the official address yourself.',
  http_link: 'Do not enter details on http pages.',
  ip_link: 'Real brands use names, not numbers. Do not open it.',
  at_symbol: 'Read the address after the “@”: that is the real site.',
  punycode: 'Type the official address yourself instead of following the link.',
  suspicious_tld: 'Be extra careful with this ending.',
  shortener: 'Ask for the full address before opening a short link.',
  brand_impersonation: 'Open the official app or type the brand’s real domain yourself.',
  lookalike_domain: 'Compare the spelling letter by letter with the official domain.',
  upi_name_mismatch: 'Check the payee name in your UPI app before approving anything.',
  upi_note_bait: 'Real refunds never ask you to pay or scan a QR code.',
  upi_prefilled_amount: 'Check the amount and payee before you enter your PIN.',
  upi_random_vpa: 'Pay only people and merchants you know.',
  upi_reported: 'Do not pay this UPI ID. Report it if someone asked you to.',
  advance_fee: 'Never pay a deposit or fee to unlock a job or withdraw “earnings”.',
  task_bait: 'Real jobs do not pay you to like posts or rate products.',
  similar_report: 'Others reported something very similar. Treat it as a scam until verified.',
  phone_reported: 'Do not pick up or call back. Block the number.',
  phone_blocked: 'You blocked this number before.',
  phone_foreign_code: 'Verify the caller through an official channel before acting.',
  phone_telemarketing: 'Promotional numbers can be ignored or blocked.',
  phone_invalid: 'Spoofed or fake numbers often look like this. Do not trust caller ID.',
  device_compromise: 'Disconnect from the internet, uninstall unknown apps and change passwords from another device.',
  remote_access: 'Never install AnyDesk, TeamViewer or similar apps for someone who contacted you.',
  account_takeover: 'Reset your password from the official site and turn on two-factor authentication.',
  money_lost: 'Call 1930 and your bank right now to freeze the transaction. Every minute counts.',
  fake_customer_care: 'Find support numbers only in the official app or website, never from a message or search ad.',
  loan_harassment: 'Borrow only from RBI-registered lenders. Report harassment to 1930 and do not pay extra.',
  sextortion: 'Do not pay. Keep evidence, block the sender and report to 1930.',
  investment_doubling: 'No honest investment guarantees returns. Check SEBI registration first.',
  lottery_prize: 'If you did not enter a contest, you did not win. Never pay a fee to claim a prize.',
  delivery_fee: 'Check the courier’s official app or website instead of paying from a link.',
  id_update: 'Update Aadhaar / PAN only on the official UIDAI or Income Tax portals, never via a message link.',
  pressured_request: 'Pressure is the trick. Stop, do nothing for now, and verify through the official app or number.',
}

const MODE_TYPE = { link: 'url', upi: 'upi' }

// ---------- language of the input ----------
const MR_WORDS = ['आहे', 'आहेत', 'आणि', 'तुमचे', 'तुमची', 'तुमचा', 'तुमच्या', 'तुम्हाला', 'करा', 'नाही', 'झाले', 'होईल', 'जाईल', 'केले', 'मध्ये', 'साठी', 'आत्ताच', 'लगेच', 'खाते', 'पाठवा', 'सांगा', 'द्या']
const HI_WORDS = ['है', 'हैं', 'और', 'आपका', 'आपकी', 'आपके', 'करें', 'करो', 'नहीं', 'जाएगा', 'जाएगी', 'में', 'लिए', 'अभी', 'तुरंत', 'खाता', 'कृपया', 'बताएं', 'भेजें', 'दें']
const countWords = (text, words) => words.reduce((n, w) => n + (text.match(new RegExp(`(^|[\\s,.!?।])${w}(?=$|[\\s,.!?।])`, 'gu')) || []).length, 0)

/**
 * Language to answer in: Devanagari input -> Marathi or Hindi (by common function words), otherwise English.
 * @returns {'en'|'hi'|'mr'}
 */
export function detectLang(text) {
  const t = String(text ?? '')
  const dev = (t.match(/[\u0900-\u097F]/g) || []).length
  const lat = (t.match(/[A-Za-z]/g) || []).length
  if (!dev || dev < lat / 2) return 'en'
  return countWords(t, MR_WORDS) > countWords(t, HI_WORDS) ? 'mr' : 'hi'
}

/** Severity-level tips in Hindi / Marathi (rule explanations themselves come localized from the engine). */
const SEV_TIPS = {
  hi: {
    high: 'रुकें: कुछ भी क्लिक, भुगतान या साझा न करें। केवल आधिकारिक ऐप या नंबर से पुष्टि करें। पैसे गए हों तो तुरंत 1930 पर कॉल करें।',
    medium: 'सावधान रहें: जल्दबाज़ी न करें और आधिकारिक माध्यम से पुष्टि करें।',
    low: 'अकेले यह बड़ा खतरा नहीं है, पर बाकी संकेतों के साथ ध्यान रखें।',
  },
  mr: {
    high: 'थांबा: काहीही क्लिक करू नका, पैसे भरू नका किंवा माहिती शेअर करू नका. फक्त अधिकृत ॲप किंवा नंबरवरून खात्री करा. पैसे गेले असल्यास लगेच 1930 वर कॉल करा.',
    medium: 'सावध रहा: घाई करू नका आणि अधिकृत मार्गाने खात्री करा.',
    low: 'एकट्याने हा मोठा धोका नाही, पण इतर संकेतांसोबत लक्ष ठेवा.',
  },
}
const SEV_RANK = { high: 3, medium: 2, low: 1 }

/**
 * TrustLens analyse(mode, text) backed by our engine.
 * mode: 'link' | 'message' | 'upi' (a phone number typed as a "message" gets our phone rules).
 * @returns {{ fs: object[], marks: number[][], result: object }}
 */
export function analyseTL(mode, text, { reports, blocked, lang } = {}) {
  const value = String(text ?? '')
  const outLang = lang || detectLang(value)
  let type = MODE_TYPE[mode]
  if (!type) type = detectType(value) === 'phone' ? 'phone' : detectType(value) === 'upi' ? 'upi' : 'text'
  const result = analyzeSync(value, { type, reports, blocked, lang: outLang })
  const fs = result.flags.map((f) => ({
    id: TL_ID[f.id] ?? f.id,
    rid: f.id,
    w: f.weight,
    t: f.label,
    why: f.explanation,
    sev: f.severity, // 'high' | 'medium' | 'low' -> red / yellow / green in the UI
    crit: CRITICAL_RULES.has(f.id) && !f.baseWeight, // decisive sign -> the whole statement is severe
    ctx: f.context || null, // how its sentence was read: request / warning / question / incident / statement
    base: f.baseWeight || null, // full weight before the context discount (null = not discounted)
    // details and tips are English; for Hindi / Marathi input use a localized tip for the severity
    tip: outLang === 'en' ? f.detail || TIPS[f.id] || 'Verify through the official app or number before acting.' : SEV_TIPS[outLang][f.severity],
    ev: f.matches.length ? [...new Set(f.matches.map((m) => m.text))] : [f.detail || f.label],
  }))
  // Two of our rules can share a TrustLens id (e.g. upi_reported / similar_report -> "reported"); keep ids unique.
  const seen = new Map()
  for (const f of fs) {
    const n = seen.get(f.id) || 0
    seen.set(f.id, n + 1)
    if (n) f.id = `${f.id}-${n + 1}`
  }
  // [start, end, severity]: a highlight takes the most serious severity among the rules that matched it
  const sevOf = Object.fromEntries(result.flags.map((f) => [f.id, f.severity]))
  const marks = result.highlights.map((h) => {
    const sev = (h.flagIds || []).map((id) => sevOf[id]).sort((x, y) => SEV_RANK[y] - SEV_RANK[x])[0] || 'medium'
    return [h.start, h.end, sev]
  })
  return { fs: fs.sort((a, b) => b.w - a.w), marks, lang: outLang, level: result.risk, sentences: result.parsed?.sentences || [], result }
}

// ---------- reports ----------

const STATUS_TO_TL = {
  submitted: 'Submitted',
  unverified: 'Submitted',
  under_review: 'Under review',
  action_taken: 'Action taken',
  closed: 'Resolved',
  resolved: 'Resolved',
  rejected: 'Rejected',
}
const STATUS_FROM_TL = {
  Submitted: 'submitted',
  'Under review': 'under_review',
  'Action taken': 'action_taken',
  Resolved: 'closed',
  Rejected: 'rejected',
}
const CATEGORY_OF_TYPE = {
  kyc: 'Banking scam',
  electricity: 'Other',
  'digital-arrest': 'Digital arrest',
  'job-task': 'Fake job',
  'upi-refund': 'UPI fraud',
  phishing: 'Phishing',
}
const TYPE_OF_CATEGORY = {
  'UPI fraud': 'upi-refund',
  'Banking scam': 'kyc',
  Phishing: 'phishing',
  'Fake job': 'job-task',
  'Digital arrest': 'digital-arrest',
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s)
const ms = (v) => (typeof v === 'number' ? v : Date.parse(v) || Date.now())
const iso = (v) => new Date(ms(v)).toISOString()

/** What TrustLens shows as "Message, link or UPI ID involved". */
export const contentOf = (r) => r.content ?? (messageOf(r) || r.url || r.upiId || r.phone || '')

/**
 * Store report (shared Report shape or seed shape) -> TrustLens report.
 * @param {object} r
 * @param {(value: string) => number} scoreOf  automated score for content without a stored riskScore
 */
export function reportToTL(r, scoreOf) {
  const content = contentOf(r)
  const type = normScamId(r.scamType ?? r.type)
  const createdAt = ms(r.createdAt)
  const riskScore = r.riskScore ?? (content ? scoreOf(content) : 0)
  const notes = Array.isArray(r.notes) && r.notes.length
    ? r.notes.map((n) => ({ at: ms(n.at), author: n.author || 'Reviewer', text: n.text }))
    : [{ at: createdAt, author: 'System', text: 'Report received.' }]
  return {
    ...pick(r, ['auto', 'review', 'rq', 'flags', 'family', 'disputed', 'amountLost']),
    id: r.trackingId || r.id,
    _id: r.id,
    category: r.category || CATEGORY_OF_TYPE[type] || 'Other',
    description: r.description || messageOf(r) || '',
    content,
    riskScore,
    status: STATUS_TO_TL[r.status] || 'Submitted',
    priority: cap(r.priority || getPriority(Number(r.amountLost) || 0, type)) || 'Low',
    state: r.state || 'Other',
    createdAt,
    notes,
  }
}

/** Where content lives in the shared Report shape. */
function contentFields(content) {
  const v = String(content || '').trim()
  if (!v) return {}
  const t = detectType(v)
  if (t === 'url') return { url: v }
  if (t === 'upi') return { upiId: v.startsWith('upi://') ? (new URLSearchParams(v.split('?')[1]).get('pa') || v) : v }
  if (t === 'phone') return { phone: v }
  return { messageText: v }
}

/**
 * TrustLens report -> store report. Keeps every field of the original store report (seed `type` /
 * `message` etc.) and adds TrustLens-only fields (category, state, auto, review, rq…) alongside.
 * @param {(content: string) => string|null} [typeOf] scam type for NEW reports (engine verdict on the content)
 */
export function reportFromTL(v, orig, typeOf) {
  const base = orig || {}
  const isNew = !orig
  return {
    ...base,
    ...(isNew ? contentFields(v.content) : {}),
    ...pick(v, ['auto', 'review', 'rq', 'flags', 'family', 'disputed', 'amountLost']),
    id: v._id || v.id,
    trackingId: v.id,
    category: v.category,
    description: v.description,
    content: v.content,
    // existing reports keep their type; new ones take the engine's verdict on the content, then the chosen category
    scamType: base.scamType ?? base.type ?? (isNew && typeOf ? typeOf(v.content) : null) ?? TYPE_OF_CATEGORY[v.category] ?? '',
    riskScore: v.riskScore,
    status: STATUS_FROM_TL[v.status] || base.status || 'submitted',
    priority: String(v.priority || 'low').toLowerCase(),
    state: v.state,
    createdAt: iso(v.createdAt),
    notes: (v.notes || []).map((n) => ({ text: n.text, at: iso(n.at), author: n.author })),
    reportedBy: base.reportedBy ?? LOCAL_REPORTER,
  }
}

function pick(o, keys) {
  const out = {}
  for (const k of keys) if (o[k] !== undefined) out[k] = o[k]
  return out
}
