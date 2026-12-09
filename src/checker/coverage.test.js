// Wider coverage (src/checker/extraRules.js) and the unknown-input fallback (result.matched).
import { describe, expect, it } from 'vitest'
import { analyzeSync } from './index.js'
import { isScamType, normScamId } from '../lib/reports.js'
import modules from '../data/modules.js'

const ids = (r) => r.flags.map((f) => f.id)

describe('device-security', () => {
  it('"I have a trojan horse on my computer" → device compromise, not safe', () => {
    const r = analyzeSync('I have a trojan horse on my computer')
    expect(ids(r)).toContain('device_compromise')
    expect(r.scamType).toBe('device_security')
    expect(r.matched).toBe(true)
    expect(r.risk).not.toBe('low')
  })

  it('"mera phone hack ho gaya" (Hinglish) → device compromise', () => {
    const r = analyzeSync('mera phone hack ho gaya')
    expect(ids(r)).toContain('device_compromise')
    expect(r.scamType).toBe('device_security')
  })

  it('"someone asked me to install AnyDesk" → remote access', () => {
    const r = analyzeSync('someone asked me to install AnyDesk')
    expect(ids(r)).toContain('remote_access')
    expect(r.scamType).toBe('device_security')
    expect(r.risk).not.toBe('low')
  })

  it('Hindi and Marathi: हैक हो गया / हॅक झाला', () => {
    expect(analyzeSync('मेरा फोन हैक हो गया').scamType).toBe('device_security')
    expect(analyzeSync('माझा फोन हॅक झाला').scamType).toBe('device_security')
  })

  it('unrequested OTPs and money deducted → takeover + money lost, high risk', () => {
    const r = analyzeSync('paise kat gaye account se, OTP aaya bina maange')
    expect(ids(r)).toEqual(expect.arrayContaining(['money_lost', 'account_takeover']))
    expect(r.risk).toBe('high')
  })

  it('labels exist in en / hi / mr', () => {
    for (const lang of ['en', 'hi', 'mr']) {
      const f = analyzeSync('someone asked me to install AnyDesk', { lang }).flags.find((x) => x.id === 'remote_access')
      expect(f.label).not.toBe('remote_access')
      expect(f.explanation.length).toBeGreaterThan(20)
    }
  })

  it('is a shared scam type with a 4-question Learn module', () => {
    expect(isScamType(normScamId('device_security'))).toBe(true)
    const m = modules.find((x) => x.id === 'device-security')
    expect(m.questions).toHaveLength(4)
  })
})

describe('wider coverage', () => {
  const cases = [
    ['Call our customer care number 9876543210 for your refund', 'fake_customer_care', 'customer_care'],
    ['Pay the loan today or all your contacts will be informed with morphed photos', 'loan_harassment', 'loan_app'],
    ['I will make your video viral, pay 10000 or I send to your family', 'sextortion', 'sextortion'],
    ['Double your money in 30 days with guaranteed returns on crypto', 'investment_doubling', 'investment'],
    ['Congratulations, you have won a lucky draw prize. Pay processing fee to claim', 'lottery_prize', 'lottery'],
    ['Your parcel is on hold. Pay Rs 25 redelivery fee to release it', 'delivery_fee', 'delivery'],
    ['Your PAN card blocked, update PAN now', 'id_update', 'kyc'],
    ["I've been scammed, money deducted from my account", 'money_lost', null],
    ['पैसा डबल करने की स्कीम, गारंटीड रिटर्न', 'investment_doubling', 'investment'],
    ['माझी फसवणूक झाली, खात्यातून पैसे गेले', 'money_lost', null],
  ]
  for (const [text, flag, type] of cases) {
    it(`${flag}: ${text.slice(0, 40)}…`, () => {
      const r = analyzeSync(text)
      expect(ids(r)).toContain(flag)
      if (type) expect(r.scamType).toBe(type)
    })
  }

  it('does not fire on harmless look-alikes', () => {
    for (const text of ['coronavirus vaccine camp on Sunday', 'Please send it to your family members for Diwali', 'Your Swiggy order is out for delivery']) {
      expect(analyzeSync(text).flags).toEqual([])
    }
  })
})

describe('unknown-input fallback', () => {
  it('a random unrelated sentence is unmatched, not "safe"', () => {
    const r = analyzeSync('The library opens at nine and the garden behind it has new benches.')
    expect(r.flags).toEqual([])
    expect(r.matched).toBe(false)
    expect(r.scamType).toBeNull()
  })

  it('anything with a fired rule is matched', () => {
    expect(analyzeSync('Share the OTP immediately or your account will be blocked').matched).toBe(true)
  })
})
