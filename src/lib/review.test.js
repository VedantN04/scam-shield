import { beforeEach, describe, expect, it } from 'vitest'
import {
  applyReview,
  automatedFromResult,
  compareResults,
  createItem,
  panelOf,
  reopenItem,
  reviewStats,
  splitPanels,
  threatLevel,
} from './review.js'
import { analyzeSync } from '../checker/index.js'

const auto = (level, score) => Object.freeze({ score, level, flags: [], scamType: null, checkedAt: '2026-12-09T00:00:00Z' })
const item = (id, level, score) => createItem({ id, source: 'sample', content: { kind: 'text', value: id }, automated: auto(level, score), at: '2026-12-09T00:00:00Z' })
const decide = (it, status, note) => applyReview(it, { status, note, reviewer: 'R', at: '2026-12-09T01:00:00Z' })

describe('panel rules', () => {
  it('new items are pending and sit in ULTRON', () => {
    const it1 = item('a', 'high', 80)
    expect(it1.review).toBeNull()
    expect(panelOf(it1)).toBe('ultron')
  })
  it('cleared and neutralised go to JARVIS; inconclusive stays in ULTRON', () => {
    expect(panelOf(decide(item('a', 'high', 80), 'cleared'))).toBe('jarvis')
    expect(panelOf(decide(item('b', 'high', 80), 'neutralised'))).toBe('jarvis')
    expect(panelOf(decide(item('c', 'medium', 40), 'inconclusive'))).toBe('ultron')
  })
  it('splitPanels partitions everything', () => {
    const items = [item('a', 'high', 80), decide(item('b', 'low', 5), 'cleared'), decide(item('c', 'medium', 40), 'inconclusive')]
    const { ultron, jarvis } = splitPanels(items)
    expect(ultron.map((i) => i.id)).toEqual(['a', 'c'])
    expect(jarvis.map((i) => i.id)).toEqual(['b'])
  })
  it('reopen sends a resolved item back to ULTRON and keeps history', () => {
    const r = reopenItem(decide(item('a', 'high', 80), 'cleared'), { by: 'R', at: '2026-12-09T02:00:00Z' })
    expect(panelOf(r)).toBe('ultron')
    expect(r.review).toBeNull()
    expect(r.history.map((h) => h.action)).toEqual(['scanned', 'cleared', 'reopened'])
  })
  it('rejects invalid statuses', () => {
    expect(() => decide(item('a', 'high', 80), 'pending')).toThrow()
    expect(() => decide(item('a', 'high', 80), 'deleted')).toThrow()
  })
})

describe('the automated result never changes after review', () => {
  it('through review, re-review and reopen', () => {
    const it0 = item('a', 'high', 86)
    const snapshot = JSON.stringify(it0.automated)
    let it1 = decide(it0, 'inconclusive')
    it1 = decide(it1, 'cleared', 'false alarm')
    it1 = reopenItem(it1)
    it1 = decide(it1, 'neutralised')
    expect(it1.automated).toBe(it0.automated) // same reference
    expect(JSON.stringify(it1.automated)).toBe(snapshot)
    expect(it1.history).toHaveLength(5)
  })
  it('the snapshot is deep-frozen', () => {
    const a = automatedFromResult(analyzeSync('Share the OTP now or your account will be blocked today'), 'T')
    expect(Object.isFrozen(a)).toBe(true)
    expect(Object.isFrozen(a.flags)).toBe(true)
    expect(() => { 'use strict'; a.score = 0 }).toThrow()
    expect(() => { a.flags[0].weight = 0 }).toThrow()
  })
  it('applyReview ignores a smuggled automated field', () => {
    const it0 = item('a', 'high', 86)
    const r = applyReview({ ...it0 }, { status: 'cleared', automated: auto('low', 0) })
    expect(r.automated.score).toBe(86)
  })
})

describe('threat indicator', () => {
  it('0 unresolved -> LOW', () => {
    expect(threatLevel([decide(item('a', 'high', 90), 'neutralised')])).toMatchObject({ level: 'LOW', points: 0, total: 0 })
  })
  it('the brief example: 2 high + 1 medium -> ELEVATED, with the formula', () => {
    const t = threatLevel([item('a', 'high', 90), item('b', 'high', 70), decide(item('c', 'medium', 40), 'inconclusive'), decide(item('d', 'high', 99), 'cleared')])
    expect(t).toMatchObject({ level: 'ELEVATED', points: 8, total: 3, counts: { high: 2, medium: 1, low: 0 } })
    expect(t.formula).toBe('3 unresolved: 2 high, 1 medium → 8 pts → ELEVATED')
  })
  it.each([
    [['low'], 'GUARDED'],
    [['high'], 'GUARDED'],
    [['high', 'low'], 'ELEVATED'],
    [['high', 'high', 'high'], 'SEVERE'],
  ])('%j -> %s', (levels, want) => {
    expect(threatLevel(levels.map((l, i) => item(String(i), l, 50))).level).toBe(want)
  })
  it('updates when an item is resolved', () => {
    const items = [item('a', 'high', 90), item('b', 'high', 70), item('c', 'high', 70)]
    expect(threatLevel(items).level).toBe('SEVERE')
    items[0] = decide(items[0], 'neutralised')
    expect(threatLevel(items).level).toBe('ELEVATED')
  })
})

describe('automated vs manual', () => {
  it('outcomes', () => {
    expect(compareResults(decide(item('a', 'high', 90), 'neutralised'))).toEqual({ agree: true, outcome: 'true_positive' })
    expect(compareResults(decide(item('b', 'medium', 35), 'cleared'))).toEqual({ agree: false, outcome: 'false_positive' })
    expect(compareResults(decide(item('c', 'low', 0), 'neutralised'))).toEqual({ agree: false, outcome: 'false_negative' })
    expect(compareResults(decide(item('d', 'low', 15), 'cleared'))).toEqual({ agree: true, outcome: 'true_negative' })
    expect(compareResults(item('e', 'high', 90))).toBeNull()
    expect(compareResults(decide(item('f', 'high', 90), 'inconclusive'))).toBeNull()
  })
  it('default verdicts read naturally', () => {
    expect(decide(item('a', 'medium', 35), 'cleared').review.verdict).toBe('Cleared — false alarm')
    expect(decide(item('b', 'low', 10), 'cleared').review.verdict).toBe('Cleared — safe')
    expect(decide(item('c', 'high', 90), 'neutralised').review.verdict).toBe('Neutralised — confirmed scam')
    expect(decide(item('d', 'low', 0), 'neutralised').review.verdict).toBe('Neutralised — scam the rules missed')
  })
  it('stats: agreement only over decided items', () => {
    const s = reviewStats([
      decide(item('a', 'high', 90), 'neutralised'), // TP
      decide(item('b', 'medium', 35), 'cleared'), // FP
      decide(item('c', 'low', 0), 'neutralised'), // FN
      decide(item('d', 'low', 15), 'cleared'), // TN
      decide(item('e', 'medium', 40), 'inconclusive'),
      item('f', 'high', 90), // pending
    ])
    expect(s).toEqual({ total: 6, reviewed: 5, decided: 4, inconclusive: 1, agree: 2, agreementPct: 50, falsePositives: 1, falseNegatives: 1 })
  })
  it('no decisions -> agreement null', () => {
    expect(reviewStats([item('a', 'high', 90)]).agreementPct).toBeNull()
  })
})

// ---------- store + actions (localStorage) ----------

const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}
globalThis.window ??= globalThis
globalThis.window.dispatchEvent ??= () => true
globalThis.CustomEvent ??= class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail } }

const store = await import('../store.js')
const actions = await import('./reviewActions.js')

describe('board actions (store.js)', () => {
  beforeEach(() => {
    mem.clear()
    store.setRole('reviewer')
  })

  it('"Send for human review" puts an unmatched input in ULTRON as inconclusive, even for a normal user', () => {
    store.setRole('user')
    const sent = actions.sendForHumanReview('The library opens at nine and the garden behind it has new benches.')
    const saved = store.getReviews().find((i) => i.id === sent.id)
    expect(saved.review.status).toBe('inconclusive')
    expect(panelOf(saved)).toBe('ultron')
    expect(saved.automated).toMatchObject({ score: 0, flags: [] })
  })

  it('seeds 8 samples covering scams, a false positive, an inconclusive, a safe one and a miss', () => {
    actions.ensureReviewsSeeded()
    const items = store.getReviews()
    expect(items).toHaveLength(8)
    const s = reviewStats(items)
    expect(s.falsePositives).toBe(1)
    expect(s.falseNegatives).toBe(1)
    expect(s.inconclusive).toBe(1)
    expect(threatLevel(items)).toMatchObject({ level: 'ELEVATED', counts: { high: 2, medium: 1, low: 0 } })
    const fp = items.find((i) => compareResults(i)?.outcome === 'false_positive')
    expect(fp.content.value).toMatch(/HDFC Bank/)
    expect(fp.automated.level).toBe('medium')
  })

  it('demo flow (false alarm): scan -> ULTRON -> cleared -> JARVIS as a false positive, automated kept', () => {
    actions.ensureReviewsSeeded()
    const before = threatLevel(store.getReviews())
    const it0 = actions.startDemo('falseAlarm')
    expect(it0.automated).toMatchObject({ level: 'medium', score: 35 })
    expect(threatLevel(store.getReviews()).points).toBe(before.points + 2)
    actions.reviewItem(it0.id, 'cleared', 'Genuine reminder: official app, tells you not to share OTP')
    const done = store.getReviews().find((i) => i.id === it0.id)
    expect(panelOf(done)).toBe('jarvis')
    expect(done.review.verdict).toBe('Cleared — false alarm')
    expect(compareResults(done)).toEqual({ agree: false, outcome: 'false_positive' })
    expect(done.automated).toEqual(it0.automated)
    expect(threatLevel(store.getReviews()).points).toBe(before.points)
  })

  it('demo flow (scam): scan -> ULTRON -> neutralise -> JARVIS, automated kept, threat updates', () => {
    actions.ensureReviewsSeeded()
    const before = threatLevel(store.getReviews())
    const it0 = actions.startDemo('scam')
    expect(it0.automated.level).toBe('high')
    expect(panelOf(store.getReviews().find((i) => i.id === it0.id))).toBe('ultron')
    const during = threatLevel(store.getReviews())
    expect(during.points).toBe(before.points + 3)
    expect(during.level).toBe('SEVERE')
    actions.reviewItem(it0.id, 'neutralised', 'Fake SBI login')
    const done = store.getReviews().find((i) => i.id === it0.id)
    expect(panelOf(done)).toBe('jarvis')
    expect(done.automated).toEqual(it0.automated)
    expect(done.history.map((h) => h.action)).toEqual(['scanned', 'neutralised'])
    expect(threatLevel(store.getReviews()).points).toBe(before.points)
  })

  it('store refuses to overwrite the automated result', () => {
    const it0 = actions.runAutomatedScan('Share the OTP now, account blocked today')
    store.saveReviewItem({ ...it0, automated: { score: 0, level: 'low', flags: [], scamType: null } })
    expect(store.getReviews().find((i) => i.id === it0.id).automated).toEqual(it0.automated)
  })

  it('only reviewers can review or reopen', () => {
    const it0 = actions.runAutomatedScan('Share the OTP now')
    store.setRole('user')
    expect(() => actions.reviewItem(it0.id, 'cleared')).toThrow(/reviewers/)
    expect(() => actions.reopen(it0.id)).toThrow(/reviewers/)
  })

  it('inconclusive stays in ULTRON; reopen returns a cleared item to ULTRON', () => {
    const it0 = actions.runAutomatedScan('Part time job: earn Rs 3000 per day rating hotels.')
    actions.reviewItem(it0.id, 'inconclusive', 'need more info')
    expect(panelOf(store.getReviews().find((i) => i.id === it0.id))).toBe('ultron')
    actions.reviewItem(it0.id, 'cleared')
    actions.reopen(it0.id)
    const r = store.getReviews().find((i) => i.id === it0.id)
    expect(panelOf(r)).toBe('ultron')
    expect(r.history.map((h) => h.action)).toEqual(['scanned', 'inconclusive', 'cleared', 'reopened'])
  })

  it('imports reports filed on this device once, not seed reports', () => {
    actions.ensureReviewsSeeded()
    store.addReport({ id: 'SS-1', reportedBy: 'this-device', messageText: 'Your KYC is pending, share OTP today', scamType: 'kyc' })
    store.addReport({ id: 'other', reportedBy: 'someone', messageText: 'x' })
    expect(actions.syncReportsToBoard()).toBe(1)
    expect(actions.syncReportsToBoard()).toBe(0)
    const fromReport = store.getReviews().filter((i) => i.source === 'report')
    expect(fromReport).toHaveLength(1)
    expect(fromReport[0]).toMatchObject({ ref: 'SS-1', review: null })
  })
})
