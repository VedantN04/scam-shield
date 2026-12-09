import { describe, it, expect } from 'vitest';
import { checkInputSync as check, detectType } from './index.js';
import { checkUrl, parseUrl, registrableDomain } from './url.js';
import { extractLinks, matchPhrases } from './text.js';
import { levenshtein } from './util.js';

const ids = (r) => r.flags.map((f) => f.id).sort();
const matchTexts = (r, id) => r.flags.find((f) => f.id === id)?.matches.map((m) => m.text) ?? [];

/** Every reported match must point at the right slice of the input. */
function expectValidPositions(r) {
  for (const f of r.flags) for (const m of f.matches) expect(r.input.slice(m.start, m.end)).toBe(m.text);
  for (const h of r.highlights) expect(r.input.slice(h.start, h.end)).toBe(h.text);
  for (let i = 1; i < r.highlights.length; i++) expect(r.highlights[i].start).toBeGreaterThanOrEqual(r.highlights[i - 1].end);
}

describe('utils', () => {
  it('levenshtein', () => {
    expect(levenshtein('sbi', 'sbl')).toBe(1);
    expect(levenshtein('icicibank', 'icicbank')).toBe(1);
    expect(levenshtein('paytm', 'party')).toBe(2);
  });
  it('registrableDomain handles .co.in / .gov.in', () => {
    expect(registrableDomain('retail.onlinesbi.sbi')).toBe('onlinesbi.sbi');
    expect(registrableDomain('www.sbi.co.in')).toBe('sbi.co.in');
    expect(registrableDomain('bescom.karnataka.gov.in')).toBe('karnataka.gov.in');
  });
});

describe('detectType', () => {
  it.each([
    ['https://x.com', 'url'],
    ['sbi-kyc.xyz/verify', 'url'],
    ['upi://pay?pa=a@ybl', 'upi'],
    ['refund.demo01@demo.invalid', 'upi'],
    ['+91 98765 43210', 'phone'],
    ['Your account is blocked', 'text'],
  ])('%s -> %s', (input, type) => expect(detectType(input)).toBe(type));
});

describe('text rules', () => {
  it('classic KYC SMS is high risk with all tactics and positions', () => {
    const msg =
      'Dear customer, your SBI account will be BLOCKED today due to pending KYC. Update immediately at http://sbi-kyc-update.xyz/verify or share the OTP sent to your mobile.';
    const r = check(msg);
    expect(r.risk).toBe('high');
    expect(r.scamType).toBe('kyc');
    expect(ids(r)).toEqual(
      expect.arrayContaining(['threat', 'urgency', 'otp_request', 'link_in_message', 'http_link', 'suspicious_tld', 'brand_impersonation']),
    );
    // words inside the URL must not count as tactics
    expect(matchTexts(r, 'urgency').some((t) => t.includes('kyc-update'))).toBe(false);
    expectValidPositions(r);
  });

  it('genuine bank OTP SMS ("do not share") is not flagged', () => {
    const r = check('Your OTP for txn of Rs 500 is 482913. Do not share it with anyone. -HDFC Bank');
    expect(r.flags).toEqual([]);
    expect(r.risk).toBe('low');
  });

  it('benign chat is low with no flags', () => {
    expect(check('Hi, are we still meeting for lunch tomorrow?').flags).toEqual([]);
    expect(check('Please send your PIN code for delivery').flags).toEqual([]);
  });

  it('"enter PIN to receive money" fires pin_to_receive', () => {
    const r = check('Refund approved. Enter your UPI PIN to receive the amount in your account.');
    expect(ids(r)).toContain('pin_to_receive');
    expect(r.risk).toBe('high');
    expect(r.scamType).toBe('upi_refund');
    expectValidPositions(r);
  });

  it('Hinglish', () => {
    const r = check('Aapka KYC band ho jayega. OTP agent ko bhejo aur account verify karo.');
    expect(ids(r)).toEqual(expect.arrayContaining(['threat', 'otp_request']));
    expect(r.scamType).toBe('kyc');
  });

  it('Hindi', () => {
    const r = check('आपका खाता ब्लॉक हो जाएगा। ओटीपी हमें बताएं।');
    expect(ids(r)).toEqual(expect.arrayContaining(['threat', 'otp_request']));
    expectValidPositions(r);
  });

  it('Marathi', () => {
    const r = check('तुमचे खाते ब्लॉक केले जाईल, आजच KYC अपडेट करा');
    expect(ids(r)).toEqual(expect.arrayContaining(['threat', 'urgency']));
    expectValidPositions(r);
  });

  it('digital arrest', () => {
    const r = check('A case has been filed in your name. Stay on video call and do not contact anyone.');
    expect(ids(r)).toContain('threat');
    expect(r.scamType).toBe('digital_arrest');
  });

  it('job task bait: advance fee + task bait, medium-high even without reports', () => {
    const msg = 'Earn ₹5,000 daily by liking posts. Deposit ₹199 to unlock premium tasks.';
    const r = check(msg, { reports: [] });
    expect(ids(r)).toEqual(['advance_fee', 'task_bait']);
    expect(r.scamType).toBe('job_task');
    expect(r.score).toBeGreaterThanOrEqual(60);
    expect(matchTexts(r, 'advance_fee')).toEqual(['Deposit ₹199 to unlock premium tasks']);
    expect(matchTexts(r, 'task_bait')).toEqual(['Earn ₹5,000 daily', 'by liking posts', 'premium tasks']);
    expectValidPositions(r);
    // with the seed reports it also matches the known report -> high
    const seeded = check(msg);
    expect(ids(seeded)).toEqual(['advance_fee', 'similar_report', 'task_bait']);
    expect(seeded.risk).toBe('high');
  });

  it.each([
    ['Your task slot expires in 10 minutes. Pay a refundable deposit to continue.', 'advance_fee'],
    ['Guaranteed reward! Complete one more task and pay a small activation fee to withdraw earnings.', 'advance_fee'],
    ['Part time job: earn Rs 3000 per day rating hotels. Join our Telegram group for tasks. 30% task commission.', 'task_bait'],
    ['Ghar baithe roz 2000 kamao, bas YouTube videos like karo. Telegram group join karo.', 'task_bait'],
    ['हर दिन निश्चित कमाई पाएं, पोस्ट लाइक करके तुरंत पैसे कमाएं।', 'task_bait'],
  ])('job scam: %s', (msg, rule) => {
    const r = check(msg, { reports: [] });
    expect(ids(r)).toContain(rule);
    expect(r.scamType).toBe('job_task');
    expect(r.risk).not.toBe('low');
  });

  it('task bait weight grows with distinct signals (max 40)', () => {
    const f = check('Part time job: earn Rs 3000 per day rating hotels. Join our Telegram group. 30% task commission.', { reports: [] })
      .flags.find((x) => x.id === 'task_bait');
    expect(f.matches.length).toBeGreaterThanOrEqual(3);
    expect(f.weight).toBe(40);
  });

  it.each([
    'Join our Telegram channel for daily news updates',
    'Work from home opportunity at Infosys, apply on the careers page',
    'Hi, can you pay the deposit for the flat tomorrow?',
    'Salary credited: Rs 45,000 to your account XX1234. -HDFC Bank',
    'Your Netflix payment failed. Please update your card.',
  ])('no job flags on normal message: %s', (msg) => {
    const r = check(msg, { reports: [] });
    expect(ids(r).filter((i) => i === 'advance_fee' || i === 'task_bait')).toEqual([]);
  });

  it('localizes labels with English fallback', () => {
    const msg = 'Your account will be blocked today. Visit http://sbi-kyc.xyz';
    const hi = check(msg, { lang: 'hi' });
    expect(hi.flags.find((f) => f.id === 'threat').label).toBe('धमकी या परिणाम');
    // brand_impersonation isn't in ruleText.js -> comes from EXTRA_TEXT in flags.js
    expect(hi.flags.find((f) => f.id === 'brand_impersonation').label).toBe('अनधिकृत डोमेन में ब्रांड का नाम');
    // unknown language -> English
    expect(check(msg, { lang: 'ta' }).flags.find((f) => f.id === 'threat').label).toBe('Threat or consequence');
  });

  it('fuzzy phrase matching uses phrases.js', () => {
    const hits = matchPhrases('please share the otp now to complete your verification');
    expect(hits.some((h) => h.tactic === 'otp_request')).toBe(true);
  });

  it('extracts bare-domain links and trims punctuation', () => {
    expect(extractLinks('Visit sbi-kyc.xyz/verify. Or www.bit.ly/abc, ok?').map((l) => l.text)).toEqual([
      'sbi-kyc.xyz/verify',
      'www.bit.ly/abc',
    ]);
  });
});

describe('url rules', () => {
  const urlIds = (u) => ids(check(u, { type: 'url' }));

  it('official domains are clean', () => {
    for (const u of ['https://www.onlinesbi.sbi/', 'https://pay.google.com/x', 'https://www.amazon.in/gp', 'https://hdfcbank.com', 'https://party.com']) {
      expect(urlIds(u), u).toEqual([]);
    }
  });

  it('"@" trick + lookalike + tld + http', () => {
    const r = check('http://www.sbi.co.in@sbl-netbanking.top/login');
    expect(ids(r)).toEqual(['at_symbol', 'http_link', 'lookalike_domain', 'suspicious_tld']);
    expect(r.risk).toBe('high');
    expect(r.parsed.hostname).toBe('sbl-netbanking.top');
    expectValidPositions(r);
  });

  it('IP host (also in seed report 003)', () => expect(urlIds('http://198.51.100.24/bill')).toEqual(['http_link', 'ip_link', 'similar_report']));
  it('IP host, unreported', () => expect(urlIds('http://203.0.113.9/x')).toEqual(['http_link', 'ip_link']));
  it('shortener', () => expect(urlIds('bit.ly/3xYz')).toEqual(['shortener']));
  it('punycode', () => expect(urlIds('https://xn--pytm-0qa.com')).toContain('punycode'));
  it('brand in unofficial domain', () => {
    expect(urlIds('https://paytm-helpdesk.example.invalid/verify-refund')).toEqual(['brand_impersonation']);
    expect(urlIds('https://flipkart.com.verify-now.top')).toEqual(['brand_impersonation', 'suspicious_tld']);
  });
  it('typosquat within Levenshtein threshold', () => {
    expect(urlIds('https://icicbank.com')).toEqual(['lookalike_domain']);
    expect(urlIds('https://hdfcbnak.com')).toEqual(['lookalike_domain']); // distance 2, long keyword
  });

  it('offset positions when embedded in text', () => {
    const r = checkUrl('http://1.2.3.4/x', { offset: 10 });
    expect(r.flags.find((f) => f.id === 'ip_link').matches[0]).toMatchObject({ start: 17, end: 24 });
  });

  it('parseUrl rejects non-URLs', () => {
    expect(parseUrl('hello world')).toBeNull();
    expect(parseUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('TrustLens examples (engine additions)', () => {
  it('fuzzy phrase matches stay inside one sentence (fine-grained highlights)', () => {
    const msg = 'Dear customer, your SBI account will be blocked today. Update KYC immediately: http://sbi-kyc-update.top/login and share the OTP to confirm.';
    const r = check(msg);
    expect(r.highlights.length).toBeGreaterThanOrEqual(5);
    for (const h of r.highlights) expect(/[.!?]\s/.test(h.text)).toBe(false);
    expectValidPositions(r);
  });
  it('job bait without a ₹ sign + guaranteed returns', () => {
    const r = check('Work from home task-based job! Earn 5000 per day. Guaranteed returns on crypto too.', { reports: [] });
    expect(ids(r)).toEqual(expect.arrayContaining(['task_bait', 'reward']));
    expect(r.risk).not.toBe('low');
  });
  it('global brand look-alike (paypa1.com) but not apply-now.com or the real paypal.com', () => {
    expect(ids(check('paypa1.com/login', { type: 'url' }))).toContain('lookalike_domain');
    expect(ids(check('https://apply-now.com/jobs', { type: 'url' }))).toEqual([]);
    expect(ids(check('https://www.paypal.com/in', { type: 'url' }))).toEqual([]);
  });
  it('UPI ID posing as a support desk on a personal handle', () => {
    expect(ids(check('refund.support@ybl', { reports: [] }))).toEqual(['upi_name_mismatch']);
    expect(ids(check('ramesh.kumar@okaxis', { reports: [] }))).toEqual([]);
    expect(ids(check('support@hdfcbank', { reports: [] }))).toEqual([]); // merchant handle, not a personal app
  });
});
