import { describe, it, expect } from 'vitest'
import { SCAM_TYPES, getScamLabel, getScamName, isScamType, normScamId } from './reports.js'
import { analyzeSync } from '../checker/index.js'

describe('shared scam types', () => {
  it('includes phishing with en/hi/mr labels', () => {
    expect(isScamType('phishing')).toBe(true)
    expect(getScamName('phishing')).toBe('Phishing / Fake Link Scam')
    expect(getScamLabel('phishing', 'hi')).toMatch(/फ़िशिंग/)
    expect(getScamLabel('phishing', 'mr')).toMatch(/फिशिंग/)
  })

  it('every type has en/hi/mr labels', () => {
    for (const t of SCAM_TYPES) for (const l of ['en', 'hi', 'mr']) expect(t.labels[l], `${t.id}.${l}`).toBeTruthy()
  })

  it('accepts the checker underscore form', () => {
    expect(normScamId('job_task')).toBe('job-task')
    expect(getScamName('digital_arrest')).toBe('Digital Arrest Scam')
    expect(getScamLabel('unknown_thing')).toBe('unknown_thing')
  })

  it('every scamType the checker can return is a shared type', () => {
    const inputs = [
      'https://paytm-helpdesk.example.invalid/verify-refund', // link -> phishing
      'Your SBI KYC is pending, account will be blocked today. Share OTP.',
      'Your electricity connection will be cut off tonight. Pay immediately.',
      'A case has been filed in your name. Stay on video call.',
      'Earn ₹5,000 daily by liking posts. Deposit ₹199 to unlock premium tasks.',
      'upi://pay?pa=9876543210123@ybl&pn=SBI%20Refund&am=4999&tn=KYC%20refund',
      '+91-00000-10001',
    ]
    for (const q of inputs) {
      const t = analyzeSync(q).scamType
      expect(t, q).toBeTruthy()
      expect(isScamType(t), `${q} -> ${t}`).toBe(true)
    }
  })
})
