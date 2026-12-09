// Doomsday review board: J.A.R.V.I.S. (resolved) vs U.L.T.R.O.N. (unresolved).
// Pure functions only — no React, no localStorage. State lives in store.js; actions in reviewActions.js.
//
// ReviewItem = {
//   id, source: 'report' | 'check' | 'sample', ref?,          // ref = report id when source is 'report'
//   content: { kind: 'text'|'url'|'upi'|'phone', value },
//   automated: { score, level, flags: [{ id, label, weight }], scamType, checkedAt },  // FROZEN, never overwritten
//   review: { status, verdict, reviewer, note, reviewedAt } | null,                   // null = pending, never reviewed
//   history: [{ action, by, at, note }],
//   createdAt,
// }

export const REVIEW_STATUSES = ['pending', 'cleared', 'neutralised', 'inconclusive']

/** Which panel an item belongs to. ULTRON = pending + inconclusive; JARVIS = cleared + neutralised. */
export const PANEL_OF_STATUS = { pending: 'ultron', inconclusive: 'ultron', cleared: 'jarvis', neutralised: 'jarvis' }

export const statusOf = (item) => item?.review?.status ?? 'pending'
export const panelOf = (item) => PANEL_OF_STATUS[statusOf(item)] ?? 'ultron'

const deepFreeze = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o)
    for (const v of Object.values(o)) deepFreeze(v)
  }
  return o
}

/** Snapshot of an analyze() result. Only what the board needs, deep-frozen. */
export function automatedFromResult(result, checkedAt = new Date().toISOString()) {
  return deepFreeze({
    score: result.score,
    level: result.risk, // 'low' | 'medium' | 'high'
    flags: result.flags.map((f) => ({ id: f.id, label: f.label, weight: f.weight })),
    scamType: result.scamType ?? null,
    checkedAt,
  })
}

/** New pending item. `automated` is frozen here and never replaced afterwards. */
export function createItem({ id, source, content, automated, ref, at = new Date().toISOString(), by = 'Automated scan' }) {
  return {
    id,
    source,
    ...(ref ? { ref } : {}),
    content,
    automated: deepFreeze(automated),
    review: null,
    history: [{ action: 'scanned', by, at, note: `Automated: ${automated.level.toUpperCase()} ${automated.score}` }],
    createdAt: at,
  }
}

/** Default human-readable verdict for a status, given what the automated check said. */
export function defaultVerdict(status, automated) {
  const flagged = isAutoFlagged(automated)
  if (status === 'cleared') return flagged ? 'Cleared — false alarm' : 'Cleared — safe'
  if (status === 'neutralised') return flagged ? 'Neutralised — confirmed scam' : 'Neutralised — scam the rules missed'
  if (status === 'inconclusive') return 'Inconclusive — needs more information'
  return 'Pending review'
}

/**
 * Record a human decision. Returns a NEW item; `automated` is carried over by reference, untouched.
 * @param {object} item
 * @param {{ status: 'cleared'|'neutralised'|'inconclusive', note?: string, reviewer?: string, verdict?: string, at?: string }} decision
 */
export function applyReview(item, { status, note = '', reviewer = 'Reviewer', verdict, at = new Date().toISOString() }) {
  if (!['cleared', 'neutralised', 'inconclusive'].includes(status)) throw new Error(`Invalid review status: ${status}`)
  const v = verdict || defaultVerdict(status, item.automated)
  return {
    ...item,
    automated: item.automated,
    review: { status, verdict: v, reviewer, note, reviewedAt: at },
    history: [...item.history, { action: status, by: reviewer, at, note: note || v }],
  }
}

/** Send a resolved item back to ULTRON for another look. History keeps the earlier decision. */
export function reopenItem(item, { by = 'Reviewer', note = '', at = new Date().toISOString() } = {}) {
  return {
    ...item,
    automated: item.automated,
    review: null,
    history: [...item.history, { action: 'reopened', by, at, note: note || `Reopened (was ${statusOf(item)})` }],
  }
}

export function splitPanels(items) {
  const ultron = []
  const jarvis = []
  for (const it of items) (panelOf(it) === 'jarvis' ? jarvis : ultron).push(it)
  return { ultron, jarvis }
}

// ---------- Threat indicator ----------

export const SEVERITY_POINTS = { high: 3, medium: 2, low: 1 }
export const THREAT_LEVELS = [
  { level: 'LOW', min: 0, max: 0 },
  { level: 'GUARDED', min: 1, max: 3 },
  { level: 'ELEVATED', min: 4, max: 8 },
  { level: 'SEVERE', min: 9, max: Infinity },
]

/**
 * Threat from ULTRON items only: points = Σ severity (high 3, medium 2, low 1) using the automated level.
 * 0 → LOW · 1–3 → GUARDED · 4–8 → ELEVATED · 9+ → SEVERE.
 * @returns {{ level, points, total, counts: { high, medium, low }, formula }}
 */
export function threatLevel(items) {
  const { ultron } = splitPanels(items)
  const counts = { high: 0, medium: 0, low: 0 }
  for (const it of ultron) counts[it.automated?.level in counts ? it.automated.level : 'low']++
  const points = counts.high * 3 + counts.medium * 2 + counts.low * 1
  const level = THREAT_LEVELS.find((t) => points >= t.min && points <= t.max).level
  const parts = ['high', 'medium', 'low'].filter((k) => counts[k]).map((k) => `${counts[k]} ${k}`)
  const formula = ultron.length
    ? `${ultron.length} unresolved: ${parts.join(', ')} → ${points} pts → ${level}`
    : `0 unresolved → ${level}`
  return { level, points, total: ultron.length, counts, formula }
}

// ---------- Automated vs manual ----------

/** The automated check "flagged" an item when it scored medium or high (score ≥ 30). */
export const isAutoFlagged = (automated) => automated?.level === 'high' || automated?.level === 'medium'

/**
 * Compare the frozen automated result with the human decision.
 * @returns {null | { agree: boolean, outcome: 'true_positive'|'false_positive'|'true_negative'|'false_negative' }}
 *   null while pending or inconclusive (no decision to compare against).
 */
export function compareResults(item) {
  const status = statusOf(item)
  if (status !== 'cleared' && status !== 'neutralised') return null
  const auto = isAutoFlagged(item.automated)
  const human = status === 'neutralised'
  const outcome = auto && human ? 'true_positive' : auto && !human ? 'false_positive' : !auto && human ? 'false_negative' : 'true_negative'
  return { agree: auto === human, outcome }
}

/**
 * Board-wide stats. `reviewed` = items with a human decision (cleared / neutralised / inconclusive).
 * Agreement is measured only on decided items (cleared / neutralised).
 */
export function reviewStats(items) {
  let reviewed = 0, decided = 0, agree = 0, falsePositives = 0, falseNegatives = 0, inconclusive = 0
  for (const it of items) {
    const st = statusOf(it)
    if (st === 'pending') continue
    reviewed++
    if (st === 'inconclusive') { inconclusive++; continue }
    const c = compareResults(it)
    decided++
    if (c.agree) agree++
    if (c.outcome === 'false_positive') falsePositives++
    if (c.outcome === 'false_negative') falseNegatives++
  }
  return {
    total: items.length,
    reviewed,
    decided,
    inconclusive,
    agree,
    agreementPct: decided ? Math.round((agree / decided) * 100) : null,
    falsePositives,
    falseNegatives,
  }
}

/** Guess the content kind from the checker's detected type. */
export const contentKind = (resultType) => (['url', 'upi', 'phone'].includes(resultType) ? resultType : 'text')
