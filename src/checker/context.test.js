import { describe, it, expect } from 'vitest';
import { analyzeSync as check } from './index.js';
import { sentenceKind, splitSentences } from './context.js';

const ids = (r) => r.flags.map((f) => f.id);

describe('sentence kinds', () => {
  it.each([
    ['Share the OTP now', 'request'],
    ['Please click the link to verify', 'request'],
    ['You must install this app', 'request'],
    ['OTP humein bata do', 'request'],
    ['ओटीपी हमें बताएं।', 'request'],
    ['लगेच OTP सांगा', 'request'],
    ['Never share your OTP with anyone.', 'warning'],
    ['Beware of fraudsters asking for KYC', 'warning'],
    ['कभी भी अपना ओटीपी किसी को न बताएं।', 'warning'],
    ['Do not tell anyone and stay on the call.', 'request'], // secrecy is a demand, not advice
    ['Do not tell anyone your OTP.', 'warning'], // ...unless it is about a credential
    ['What is a trojan horse virus?', 'question'],
    ['My laptop got a trojan virus yesterday, what should I do?', 'incident'],
    ['Mera phone hack ho gaya', 'incident'],
    ['Your bill is due tomorrow.', 'statement'],
    ['Pay immediately to avoid late fee and penalty.', 'statement'], // "to avoid a penalty" is pressure, not advice
  ])('%s -> %s', (t, kind) => expect(sentenceKind(t)).toBe(kind));

  it('splits sentences with offsets', () => {
    const t = 'One. Two? तीन।';
    expect(splitSentences(t).map((s) => t.slice(s.start, s.end))).toEqual(['One.', 'Two?', 'तीन।']);
  });
});

describe('the statement decides the level, not one keyword', () => {
  it('question about a trojan -> green; victim report -> yellow; scam asking to install -> red', () => {
    const q = check('What is a trojan horse virus and how do I protect my phone?');
    expect(q.risk).toBe('low');
    expect(q.flags[0]).toMatchObject({ id: 'device_compromise', context: 'question', baseWeight: 35 });
    expect(check('My laptop got a trojan virus yesterday, what should I do?').risk).toBe('medium');
    const scam = check('Your phone has a trojan horse virus. Install this app now or your data will be leaked.');
    expect(scam.risk).toBe('high');
    expect(ids(scam)).toContain('pressured_request');
  });

  it('safety warnings are green (English + Hindi), the scam itself is red', () => {
    expect(check('Never share your OTP with anyone. Bank staff will never ask for it.').risk).toBe('low');
    expect(check('Beware of KYC scams: fraudsters send links saying your account will be blocked.').risk).toBe('low');
    expect(check('कभी भी अपना ओटीपी किसी को न बताएं। बैंक कभी नहीं माँगता।').risk).toBe('low');
    expect(check('Did someone ask you for your UPI PIN? It is a scam, report it to 1930.').risk).toBe('low');
    expect(check('Share the OTP now or your account will be blocked today.').risk).toBe('high');
  });

  it('genuine bill reminders stay yellow (medium), not red', () => {
    for (const t of [
      'Dear Customer, your HDFC Bank Credit Card payment of Rs 4,520 is due today. Pay immediately to avoid late fee and penalty. Ignore if already paid.',
      'Reminder: your electricity bill is due tomorrow. Pay immediately on the official app to avoid disconnection. Do not share your OTP with anyone.',
    ]) {
      const r = check(t);
      expect(r.risk, t).toBe('medium');
      expect(ids(r)).not.toContain('pressured_request');
    }
  });

  it('digital arrest (secrecy + stay on call + arrest threat) is severe', () => {
    const r = check('This is CBI officer. A parcel in your name has illegal items. Do not tell anyone and stay on the call. Pay a fine or face arrest.');
    expect(r.risk).toBe('high');
    expect(ids(r)).toContain('pressured_request');
  });

  it('Hindi / Marathi OTP demands are severe', () => {
    expect(check('आपका खाता आज ब्लॉक हो जाएगा। ओटीपी हमें बताएं।').risk).toBe('high');
    expect(check('तुमचे खाते आज ब्लॉक केले जाईल, लगेच OTP सांगा').risk).toBe('high');
  });

  it('a victim who shared an OTP / lost money is severe; a genuine bank debit SMS is not', () => {
    expect(check('I shared my OTP with a caller and money got debited, what now?').risk).toBe('high');
    expect(check('Maine OTP de diya, ab kya karu?').risk).toBe('high');
    expect(check('Rs 500 debited from A/c XX1234 on 09-Dec. Not you? Call 1800-123-4567. -HDFC Bank').risk).toBe('low');
  });

  it('decisive signs inside a safety warning do not make it severe', () => {
    const r = check('Your OTP for txn of Rs 500 is 482913. Do not share it with anyone. -HDFC Bank');
    expect(r.risk).toBe('low');
  });

  it('exposes how each sentence was read', () => {
    const r = check('Your account will be blocked today. Never share your OTP. Click http://sbi-kyc.xyz now.');
    expect(r.parsed.sentences.map((s) => s.kind)).toEqual(['statement', 'warning', 'request']);
    expect(r.parsed.sentences[2].text).toContain('http://sbi-kyc.xyz');
  });
});
