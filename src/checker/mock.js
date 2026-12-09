/**
 * Mock checker — same exports, signature and result shape as the real engine. Swap the import:
 *
 *   import { analyze, segmentText } from './checker/mock.js'   // mock
 *   import { analyze, segmentText } from './checker/index.js'  // real
 *
 * analyze(input: string, opts?: { type?, lang?: 'en'|'hi'|'mr', reports?: Report[], blocked?: string[] })
 *   -> Promise<CheckResult>      (checkInput = alias; analyzeSync / checkInputSync = synchronous)
 *
 * @typedef {'text'|'url'|'upi'|'phone'} InputType
 * @typedef {'low'|'medium'|'high'} RiskLevel
 *
 * @typedef {Object} Match        Character range in the ORIGINAL input (end exclusive).
 * @property {number} start
 * @property {number} end
 * @property {string} text        input.slice(start, end)
 *
 * @typedef {Object} Flag
 * @property {string} id          stable rule id, e.g. 'otp_request'
 * @property {string} label       short title, localized (falls back to English)
 * @property {string} explanation one-sentence reason, localized
 * @property {'low'|'medium'|'high'} severity
 * @property {number} weight      points this flag contributed to score
 * @property {Match[]} matches    empty when the flag isn't tied to a span
 * @property {string} [detail]    optional input-specific sentence (English), e.g. '"sbl" is 1 letter away from "sbi"'
 *
 * @typedef {Object} Highlight    Non-overlapping, sorted. Render with segmentText(input, highlights).
 * @property {number} start
 * @property {number} end
 * @property {string} text
 * @property {string[]} flagIds   flags this span belongs to
 *
 * @typedef {Object} SimilarReport
 * @property {string} id
 * @property {number} similarity  0..1 (1 = exact identifier match)
 * @property {'text'|'upiId'|'phone'|'domain'} matchedOn
 * @property {string} scamType
 * @property {string} messageText
 * @property {string} reportedAt  ISO date
 *
 * @typedef {Object} CheckResult
 * @property {InputType} type
 * @property {string} input
 * @property {number} score       0..100
 * @property {RiskLevel} risk     low < 30, medium 30-60, high > 60
 * @property {string|null} scamType e.g. 'kyc', 'electricity', 'upi_refund'
 * @property {Flag[]} flags       sorted by weight desc
 * @property {Highlight[]} highlights all flag matches merged, sorted by start (for the text view)
 * @property {SimilarReport[]} similarReports top 3
 * @property {Object|null} parsed type-specific details (see samples below)
 */

import { detectType } from './detect.js';
import { mergeSpans } from './util.js';

export { segmentText } from './segments.js';

export const SAMPLE_INPUTS = {
  text:
    'Dear customer, your SBI account will be BLOCKED today due to pending KYC. ' +
    'Update immediately at http://sbi-kyc-update.xyz/verify or share the OTP sent to your mobile.',
  url: 'http://www.sbi.co.in@sbl-netbanking.top/login',
  upi: 'upi://pay?pa=9876543210123@ybl&pn=SBI%20Refund%20Dept&am=4999&tn=KYC%20refund',
  phone: '+92 301 2345678',
};

const span = (input, needle) => {
  const i = input.toLowerCase().indexOf(needle.toLowerCase());
  return i === -1 ? [] : [{ start: i, end: i + needle.length, text: input.slice(i, i + needle.length) }];
};

const URL_RE = /(https?:\/\/[^\s]+|www\.[^\s]+)/i;

const riskOf = (score) => (score > 60 ? 'high' : score >= 30 ? 'medium' : 'low');

function finalize(type, input, flags, extra) {
  flags.sort((a, b) => b.weight - a.weight);
  const score = Math.min(100, flags.reduce((s, f) => s + f.weight, 0));
  const highlights = mergeSpans(flags.flatMap((f) => f.matches.map((m) => ({ ...m, flagIds: [f.id] }))), input);
  return {
    type,
    input,
    score,
    risk: riskOf(score),
    scamType: null,
    flags,
    highlights,
    similarReports: [],
    parsed: null,
    ...extra,
  };
}

function mockText(input) {
  const flags = [];
  const add = (id, label, explanation, severity, weight, needles) => {
    const matches = needles.flatMap((n) => span(input, n));
    if (matches.length) flags.push({ id, label, explanation, severity, weight, matches });
  };
  add('threat', 'Threat of account block', 'Scammers scare you with blocked accounts, power cuts or arrest to make you act fast.', 'high', 25, ['blocked', 'block', 'frozen', 'suspended', 'disconnected', 'arrest']);
  add('otp_request', 'Asks for OTP / PIN', 'No bank or company ever asks for your OTP, PIN or CVV.', 'high', 30, ['otp', 'pin', 'cvv']);
  add('urgency', 'Creates urgency', 'Words like "immediately" or "today" pressure you not to think.', 'medium', 10, ['immediately', 'urgent', 'today', 'within 24 hours']);
  add('kyc', 'KYC update request', 'Banks do not ask for KYC updates through SMS links.', 'medium', 15, ['kyc']);
  add('prize', 'Prize or refund offer', 'Unexpected prizes and refunds are a common bait.', 'medium', 15, ['won', 'prize', 'lottery', 'refund', 'cashback']);
  const url = input.match(URL_RE);
  if (url) {
    flags.push({
      id: 'link_in_text',
      label: 'Contains a link',
      explanation: 'The message pushes you to open a link. Check it before clicking.',
      severity: 'medium',
      weight: 15,
      matches: [{ start: url.index, end: url.index + url[0].length, text: url[0] }],
    });
  }
  if (!flags.length) {
    return finalize('text', input, [], { scamType: null });
  }
  return finalize('text', input, flags, {
    scamType: 'kyc',
    similarReports: [
      { id: 'r_102', similarity: 0.71, matchedOn: 'text', scamType: 'kyc', messageText: 'Your SBI account will be blocked today. Update KYC at http://sbi-kyc.in-verify.top', reportedAt: '2026-11-28T09:14:00Z' },
      { id: 'r_087', similarity: 0.52, matchedOn: 'text', scamType: 'kyc', messageText: 'Dear customer your PAN KYC is pending, account will be suspended. Share OTP to verify.', reportedAt: '2026-11-19T17:40:00Z' },
      { id: 'r_033', similarity: 1, matchedOn: 'domain', scamType: 'kyc', messageText: 'KYC expired! Click http://sbi-kyc-update.xyz/verify now', reportedAt: '2026-10-30T11:02:00Z' },
    ],
    parsed: { links: url ? [url[0]] : [] },
  });
}

function mockUrl(input) {
  const flags = [
    { id: 'no_https', label: 'Not secure (http)', explanation: 'The link does not use https, so data you enter is not encrypted.', severity: 'medium', weight: 15, matches: span(input, 'http://') },
    { id: 'lookalike_brand', label: 'Looks like SBI', explanation: '"sbl-netbanking" is 1 letter away from "sbi" but is not an official SBI domain.', severity: 'high', weight: 35, matches: span(input, 'sbl') },
    { id: 'suspicious_tld', label: 'Suspicious domain ending', explanation: '".top" domains are cheap and often used for scam sites.', severity: 'medium', weight: 15, matches: span(input, '.top') },
    { id: 'at_symbol', label: '"@" in link', explanation: 'Everything before "@" is ignored, so this opens sbl-netbanking.top, not sbi.co.in.', severity: 'medium', weight: 15, matches: span(input, 'www.sbi.co.in@') },
  ];
  return finalize('url', input, flags, {
    scamType: 'phishing',
    similarReports: [
      { id: 'r_145', similarity: 1, matchedOn: 'domain', scamType: 'phishing', messageText: 'SBI YONO blocked, login at http://sbl-netbanking.top/login to reactivate', reportedAt: '2026-12-02T08:21:00Z' },
    ],
    parsed: { protocol: 'http:', hostname: 'sbl-netbanking.top', tld: 'top', closestBrand: { name: 'SBI', domain: 'sbi.co.in', distance: 1 } },
  });
}

function mockUpi(input) {
  const flags = [
    { id: 'payee_mismatch', label: 'Name doesn’t match UPI ID', explanation: 'Payee calls itself "SBI Refund Dept" but the UPI ID is a personal handle.', severity: 'high', weight: 30, matches: [] },
    { id: 'upi_note_bait', label: 'Note mentions refund / KYC', explanation: 'Real refunds never require you to pay or scan anything.', severity: 'high', weight: 20, matches: [] },
    { id: 'prefilled_amount', label: 'Amount already filled', explanation: 'Scanning will send ₹4,999 from YOUR account. Paying never gives you money.', severity: 'medium', weight: 15, matches: [] },
    { id: 'random_digits_vpa', label: 'Random-looking UPI ID', explanation: 'Long strings of digits are typical of throwaway scam accounts.', severity: 'low', weight: 10, matches: [] },
  ];
  return finalize('upi', input, flags, {
    scamType: 'upi_refund',
    similarReports: [
      { id: 'r_201', similarity: 1, matchedOn: 'upiId', scamType: 'upi_refund', messageText: 'Scan this QR to receive your electricity bill refund of Rs 4999', reportedAt: '2026-12-05T14:33:00Z' },
    ],
    parsed: { pa: '9876543210123@ybl', pn: 'SBI Refund Dept', am: '4999', tn: 'KYC refund', handle: 'ybl', reportCount: 1 },
  });
}

function mockPhone(input) {
  const flags = [
    { id: 'foreign_scam_code', label: 'Foreign number (+92)', explanation: 'Calls and WhatsApp messages from +92 are often linked to scams targeting India.', severity: 'high', weight: 30, matches: [] },
    { id: 'phone_reported', label: 'Reported 4 times', explanation: 'Other users reported this number for "digital arrest" scams.', severity: 'high', weight: 35, matches: [] },
  ];
  return finalize('phone', input, flags, {
    scamType: 'digital_arrest',
    similarReports: [
      { id: 'r_310', similarity: 1, matchedOn: 'phone', scamType: 'digital_arrest', messageText: 'Caller claimed to be CBI officer, said a parcel in my name had drugs', reportedAt: '2026-12-07T19:05:00Z' },
      { id: 'r_298', similarity: 1, matchedOn: 'phone', scamType: 'digital_arrest', messageText: 'Video call from fake police, asked to transfer money for verification', reportedAt: '2026-12-01T12:47:00Z' },
    ],
    parsed: { normalized: '+923012345678', countryCode: '+92', isIndian: false, reportCount: 4, inBlocklist: false },
  });
}

export { detectType };

const BUILDERS = { text: mockText, url: mockUrl, upi: mockUpi, phone: mockPhone };

/** Synchronous version (handy for tests / storybook). Options other than `type` are ignored by the mock. */
export function analyzeSync(input, { type } = {}) {
  const value = input ?? '';
  const t = type || detectType(value);
  return BUILDERS[t](value || SAMPLE_INPUTS[t]);
}

/** @returns {Promise<CheckResult>} — resolves after ~400ms to mimic real work. Same signature as index.js. */
export function analyze(input, opts = {}) {
  return new Promise((resolve) => setTimeout(() => resolve(analyzeSync(input, opts)), 400));
}

export const checkInput = analyze;
export const checkInputSync = analyzeSync;

export default analyze;
