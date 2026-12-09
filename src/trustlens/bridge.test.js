import { describe, it, expect } from 'vitest'
import seedReports from '../data/seedReports.json' with { type: 'json' }
import { WEIGHTS } from '../checker/flags.js'
import { TIPS, TL_ID, analyseTL, detectLang, reportFromTL, reportToTL } from './bridge.js'

const KYC = 'Dear customer, your SBI account will be blocked today. Update KYC immediately: http://sbi-kyc-update.top/login and share the OTP to confirm.'

describe('analyseTL: our engine in TrustLens flag shape', () => {
  it('returns {id, w, t, why, tip, ev} flags and marks for a message', () => {
    const { fs, marks, result } = analyseTL('message', KYC)
    expect(fs.length).toBeGreaterThan(3)
    for (const f of fs) {
      expect(f).toMatchObject({ id: expect.any(String), w: expect.any(Number), t: expect.any(String), why: expect.any(String), tip: expect.any(String) })
      expect(f.ev.length).toBeGreaterThan(0)
    }
    // TrustLens score() = capped sum of w = our score
    expect(Math.min(100, fs.reduce((s, f) => s + f.w, 0))).toBe(result.score)
    // ids TrustLens' Scam DNA / X-ray understand
    expect(fs.map((f) => f.id)).toEqual(expect.arrayContaining(['credentials', 'brand', 'nohttps', 'tld']))
    for (const [a, b] of marks) expect(KYC.slice(a, b).length).toBeGreaterThan(0)
  })

  it('modes: link -> URL rules, upi -> UPI rules, phone typed as message -> phone rules', () => {
    expect(analyseTL('link', 'http://www.sbi.co.in@sbl-netbanking.top/login').fs.map((f) => f.id)).toEqual(
      expect.arrayContaining(['lookalike', 'userinfo', 'tld', 'nohttps']),
    )
    expect(analyseTL('upi', 'refund.demo01@demo.invalid', { reports: seedReports }).fs.map((f) => f.rid)).toContain('upi_reported')
    const phone = analyseTL('message', '+91-00000-10001', { reports: seedReports })
    expect(phone.result.type).toBe('phone')
    expect(phone.fs.map((f) => f.rid)).toContain('phone_reported')
  })

  it('flag ids stay unique (two rules mapping to "reported")', () => {
    const { fs } = analyseTL('upi', 'upi://pay?pa=refund.demo01@demo.invalid&pn=SBI%20Refund&am=499', { reports: seedReports })
    expect(new Set(fs.map((f) => f.id)).size).toBe(fs.length)
  })

  it('every engine rule has a TrustLens id and a tip', () => {
    for (const id of Object.keys(WEIGHTS)) {
      expect(TL_ID[id], id).toBeTruthy()
      expect(TIPS[id], id).toBeTruthy()
    }
  })

  it('harmless message: no flags', () => {
    expect(analyseTL('message', 'Hi! Lunch at 1pm tomorrow?').fs).toEqual([])
  })
})

describe('reports: store <-> TrustLens', () => {
  const score = () => 42

  it('seed report -> TrustLens view', () => {
    const v = reportToTL(seedReports[0], score)
    expect(v).toMatchObject({
      id: 'demo-rpt-001',
      _id: 'demo-rpt-001',
      category: 'Banking scam',
      status: 'Submitted',
      content: seedReports[0].message,
      riskScore: 42,
      state: 'Other',
    })
    expect(typeof v.createdAt).toBe('number')
    expect(v.notes[0]).toMatchObject({ author: 'System', text: 'Report received.' })
  })

  it('round-trip keeps the original fields and applies TrustLens edits', () => {
    const orig = seedReports[1]
    const v = reportToTL(orig, score)
    v.status = 'Action taken'
    v.notes.push({ at: Date.now(), author: 'Reviewer', text: 'Blocked the UPI ID' })
    v.review = { verdict: 'Suspicious', reason: 'reported 3 times', by: 'Reviewer', at: Date.now() }
    const back = reportFromTL(v, orig)
    expect(back).toMatchObject({ id: orig.id, type: orig.type, message: orig.message, upiId: orig.upiId, phone: orig.phone })
    expect(back.status).toBe('action_taken')
    expect(back.review.verdict).toBe('Suspicious')
    expect(back.notes.at(-1)).toMatchObject({ author: 'Reviewer', text: 'Blocked the UPI ID' })
    expect(reportToTL(back, score)).toMatchObject({ status: 'Action taken', category: v.category, content: v.content })
  })

  it('new TrustLens report -> shared Report fields (content routed to url / upiId / phone / messageText)', () => {
    const base = { id: 'CYB-2026-0099', category: 'Phishing', description: 'x'.repeat(25), riskScore: 70, status: 'Submitted', priority: 'High', state: 'Delhi', createdAt: Date.now(), notes: [] }
    expect(reportFromTL({ ...base, content: 'http://paytm-kyc.xyz/login' })).toMatchObject({ url: 'http://paytm-kyc.xyz/login', scamType: 'phishing', reportedBy: 'this-device', priority: 'high' })
    expect(reportFromTL({ ...base, content: 'refund.support@ybl' })).toMatchObject({ upiId: 'refund.support@ybl' })
    expect(reportFromTL({ ...base, content: '+92 301 2345678' })).toMatchObject({ phone: '+92 301 2345678' })
    expect(reportFromTL({ ...base, content: 'Share OTP now' })).toMatchObject({ messageText: 'Share OTP now' })
  })

  it('new report: scam type from the engine verdict, not the default category', () => {
    const base = { id: 'CYB-2026-0100', category: 'UPI fraud', description: 'x'.repeat(25), riskScore: 90, status: 'Submitted', priority: 'High', state: 'Delhi', createdAt: Date.now(), notes: [] }
    expect(reportFromTL({ ...base, content: 'Your KYC is pending, share OTP' }, undefined, () => 'kyc').scamType).toBe('kyc')
    expect(reportFromTL({ ...base, content: 'hello' }, undefined, () => null).scamType).toBe('upi-refund') // falls back to category
  })

  it('status map both ways', () => {
    for (const [ours, tl] of [['submitted', 'Submitted'], ['under_review', 'Under review'], ['action_taken', 'Action taken'], ['closed', 'Resolved'], ['rejected', 'Rejected']]) {
      const v = reportToTL({ id: 'a', status: ours, message: 'm' }, score)
      expect(v.status).toBe(tl)
      expect(reportFromTL(v, { id: 'a', status: ours }).status).toBe(ours)
    }
  })
})

describe('output language follows the input', () => {
  it.each([
    ['आपका खाता आज ब्लॉक हो जाएगा। ओटीपी हमें बताएं।', 'hi'],
    ['तुमचे खाते ब्लॉक केले जाईल, आजच KYC अपडेट करा', 'mr'],
    ['Your account will be blocked today', 'en'],
    ['Aapka KYC band ho jayega', 'en'], // Latin-script Hinglish -> English labels
  ])('%s -> %s', (text, lang) => expect(detectLang(text)).toBe(lang))

  it('Hindi input -> Hindi flag labels, explanations and tips', () => {
    const a = analyseTL('message', 'आपका खाता आज ब्लॉक हो जाएगा। ओटीपी हमें बताएं।')
    expect(a.lang).toBe('hi')
    expect(a.fs.map((f) => f.t)).toContain('धमकी या परिणाम')
    for (const f of a.fs) expect(/[\u0900-\u097F]/.test(f.why + f.tip)).toBe(true)
  })

  it('Marathi input -> Marathi labels', () => {
    const a = analyseTL('message', 'तुमचे खाते ब्लॉक केले जाईल, आजच KYC अपडेट करा')
    expect(a.lang).toBe('mr')
    expect(a.fs.map((f) => f.t)).toContain('धमकी किंवा परिणाम')
  })
})

describe('severity colours: red serious, yellow medium, green minor', () => {
  it('trojan / malware words are serious (red), link-in-message is minor (green)', () => {
    const t = analyseTL('message', 'Your phone has a trojan horse virus, install this app to remove it')
    expect(t.fs.find((f) => f.rid === 'device_compromise').sev).toBe('high')
    expect(t.marks.every((m) => ['high', 'medium', 'low'].includes(m[2]))).toBe(true)
    expect(t.marks.some((m) => m[2] === 'high')).toBe(true)
    const k = analyseTL('message', 'Update KYC immediately at http://sbi-kyc-update.top/login')
    expect(k.fs.find((f) => f.rid === 'link_in_message').sev).toBe('low')
    expect(k.fs.find((f) => f.rid === 'urgency').sev).toBe('medium')
  })
  it('a highlight takes the most serious severity of the rules matching it', () => {
    const a = analyseTL('message', 'Share the OTP now or your account will be blocked today.')
    const otp = a.marks.find(([s, e]) => 'Share the OTP now or your account will be blocked today.'.slice(s, e).includes('OTP'))
    expect(otp[2]).toBe('high')
  })
})
