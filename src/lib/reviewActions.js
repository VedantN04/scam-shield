// Review board actions: the "simulated server". Reads/writes localStorage through store.js,
// runs the real checker for automated results, and applies the pure rules from review.js.
import { analyzeSync } from '../checker/index.js'
import seedReports from '../data/seedReports.json'
import {
  addReviewItem,
  getBlocked,
  getReports,
  getReviews,
  getRole,
  newReviewId,
  reviewsSeeded,
  saveReviewItem,
  setReviews,
} from '../store.js'
import { LOCAL_REPORTER, messageOf } from './reports.js'
import { applyReview, automatedFromResult, contentKind, createItem, reopenItem } from './review.js'

const REVIEWER = 'Reviewer'
const daysAgo = (d, h = 0) => new Date(Date.now() - d * 86400000 - h * 3600000).toISOString()

/** Run the real checker and snapshot it as a frozen automated result. */
export function scanContent(value, { at, reports = getReports(), blocked = getBlocked() } = {}) {
  const result = analyzeSync(value, { reports, blocked, lang: 'en' })
  return { result, automated: automatedFromResult(result, at), kind: contentKind(result.type) }
}

// ---------- Seed: 8 samples covering the cases judges should see ----------

/** status: null = pending. Each automated result comes from the real engine at seed time. */
export const SEED_SAMPLES = [
  {
    value: 'Dear customer, your SBI account will be BLOCKED today due to pending KYC. Update immediately at http://sbi-kyc-update.xyz/verify or share the OTP sent to your mobile.',
    status: null, ago: 0.2,
  },
  {
    value: 'upi://pay?pa=sbi.refund.demo@demo.invalid&pn=SBI%20Refund&am=499.00&cu=INR&tn=Demo%20refund%20claim',
    status: null, ago: 0.5,
  },
  {
    value: 'Part time job: earn Rs 3000 per day rating hotels. Join our Telegram group for tasks.',
    status: 'inconclusive', ago: 1,
    note: 'Could be a genuine gig ad: no fee or deposit asked yet. Need the follow-up messages before deciding.',
  },
  {
    value: '+91-00000-10001',
    status: 'neutralised', ago: 1.5,
    note: '6 community reports for the same number (KYC and electricity scripts). Added to blocklist.',
  },
  {
    value: 'Dear Customer, your HDFC Bank Credit Card payment of Rs 4,520 is due today. Pay immediately to avoid late fee and penalty. Ignore if already paid.',
    status: 'cleared', ago: 2,
    note: 'Genuine bank reminder: no link, no OTP request, matches the card statement. The urgency/penalty wording triggered the rules.',
  },
  {
    value: 'Your Swiggy order #4821 is out for delivery and will reach you in 20 minutes.',
    status: 'cleared', ago: 2.5,
    note: 'Normal delivery update; “20 minutes” was read as urgency.',
  },
  {
    value: 'Earn ₹5,000 daily by liking posts. Deposit ₹199 to unlock premium tasks.',
    status: 'neutralised', ago: 3,
    note: 'Classic task scam: pay-to-unlock after small early payouts. Matches an existing report.',
  },
  {
    value: "Hi Mom, this is my new number, my old phone broke. Can you transfer 8,000 to my friend's account for college fees? Will explain later.",
    status: 'neutralised', ago: 3.5,
    note: '"Hi Mum / new number" impersonation. No rule fired: nothing in the text is a known scam keyword, so only a human could catch it — a real miss.',
  },
]

export function buildSeedItems() {
  return SEED_SAMPLES.map((s, i) => {
    const scannedAt = daysAgo(s.ago)
    // Scored against the fixed seed reports so the sample board is the same on every device.
    const { automated, kind } = scanContent(s.value, { at: scannedAt, reports: seedReports, blocked: [] })
    let item = createItem({ id: `rev-seed-${i + 1}`, source: 'sample', content: { kind, value: s.value }, automated, at: scannedAt })
    if (s.status) item = applyReview(item, { status: s.status, note: s.note, reviewer: REVIEWER, at: daysAgo(s.ago, -3) })
    return item
  })
}

export function ensureReviewsSeeded() {
  if (!reviewsSeeded()) setReviews(buildSeedItems())
}

/** Reset the board to the 8 samples (demo convenience). */
export const resetBoard = () => setReviews(buildSeedItems())

// ---------- Actions ----------

/**
 * Scan content with analyze() and put it on the board as a pending (ULTRON) item.
 * @param {string} value
 * @param {{ source?: 'check'|'report'|'sample', ref?: string }} [opts]
 */
export function runAutomatedScan(value, { source = 'check', ref } = {}) {
  ensureReviewsSeeded()
  const text = String(value ?? '').trim()
  if (!text) throw new Error('Nothing to scan')
  const at = new Date().toISOString()
  const { automated, kind } = scanContent(text, { at })
  return addReviewItem(createItem({ id: newReviewId(), source, ref, content: { kind, value: text }, automated, at }))
}

/**
 * "Send for human review" from the Check page: scans the content and files it straight into ULTRON as
 * inconclusive (the rules couldn't match it). Anyone can do this; only reviewers can resolve it.
 */
export function sendForHumanReview(value, { by = 'User', note = 'No rule matched — sent for human review' } = {}) {
  ensureReviewsSeeded()
  const text = String(value ?? '').trim()
  if (!text) throw new Error('Nothing to send')
  const at = new Date().toISOString()
  const { automated, kind } = scanContent(text, { at })
  const item = createItem({ id: newReviewId(), source: 'check', content: { kind, value: text }, automated, at })
  return addReviewItem(applyReview(item, { status: 'inconclusive', note, reviewer: by, at }))
}

const assertReviewer = () => {
  if (getRole() !== 'reviewer') throw new Error('Only reviewers can review items')
}

/** Human decision. Moves the item between panels; the automated result is never touched. */
export function reviewItem(id, status, note = '', reviewer = REVIEWER) {
  assertReviewer()
  const item = getReviews().find((it) => it.id === id)
  if (!item) throw new Error(`No review item ${id}`)
  return saveReviewItem(applyReview(item, { status, note, reviewer }))
}

/** Send an item back to ULTRON. */
export function reopen(id, note = '') {
  assertReviewer()
  const item = getReviews().find((it) => it.id === id)
  if (!item) throw new Error(`No review item ${id}`)
  return saveReviewItem(reopenItem(item, { by: REVIEWER, note }))
}

/** What to scan for a stored report: message, else link, UPI ID, phone, description. */
export const reportContent = (r) => messageOf(r) || r.url || r.upiId || r.phone || r.description || ''

/**
 * Bring reports filed on this device into the board (once each, as pending items).
 * Seed/community reports are not imported, so the demo board isn't flooded.
 * @returns {number} how many were added
 */
export function syncReportsToBoard() {
  ensureReviewsSeeded()
  const have = new Set(getReviews().filter((it) => it.ref).map((it) => it.ref))
  let added = 0
  for (const r of getReports()) {
    if (r.reportedBy !== LOCAL_REPORTER || have.has(r.id)) continue
    const value = reportContent(r)
    if (!value.trim()) continue
    runAutomatedScan(value, { source: 'report', ref: r.id })
    added++
  }
  return added
}

// ---------- Demo ----------

/**
 * Guided demo samples (from Anaisha's TrustLens Phase 2 page):
 * - falseAlarm: a genuine utility reminder the rules flag (medium) -> reviewer should CLEAR it
 * - scam: the "@" fake SBI login link (high) -> reviewer should NEUTRALISE it
 */
export const DEMO_SAMPLES = {
  falseAlarm: 'Reminder: your electricity bill is due tomorrow. Pay immediately on the official app to avoid disconnection. Do not share your OTP with anyone.',
  scam: 'http://www.sbi.co.in@sbl-netbanking.top/login',
}
export const DEMO_SAMPLE = DEMO_SAMPLES.falseAlarm

/** Step 1 of the demo: scan a sample into ULTRON. Returns the new item. */
export const startDemo = (kind = 'falseAlarm') => runAutomatedScan(DEMO_SAMPLES[kind] ?? DEMO_SAMPLE, { source: 'sample' })
