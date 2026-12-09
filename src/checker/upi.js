import { makeFlag } from './flags.js';
import { closestBrand } from './url.js';
import { DEFAULT_REPORTS, mostCommonType, reportsFor } from './reports.js';
import { findAll, keywordRegex } from './util.js';

const VPA_RE = /^[\w.\-]{2,256}@[a-z][a-z0-9.\-]{1,63}$/i;

// Words that make a payee name sound like an organisation, not a person.
const ORG_RE = keywordRegex([
  'bank', 'refund', 'dept', 'department', 'support', 'customer care', 'care', 'helpdesk', 'help desk', 'official', 'govt',
  'government', 'electricity', 'board', 'ltd', 'limited', 'pvt', 'private limited', 'police', 'cyber cell', 'kyc', 'services',
  'income tax', 'customs', 'courier', 'cashback', 'rewards', 'lottery', 'insurance', 'finance', 'loan',
]);

const BAIT_RE = keywordRegex([
  'refund', 'prize', 'kyc', 're:won', 'winner', 'lottery', 'cashback', 'reward', 'bonus', 'claim', 'gift', 'verification',
  'verify', 'unlock', 'activation', 'release', 'penalty', 'fine', 'lucky', 'jackpot', 'kbc', 'रिफंड', 'इनाम', 'केवाईसी', 'बक्षीस', 'परतावा',
]);

/**
 * Parse upi://pay?pa=..&pn=..&am=..&tn=.. or a bare VPA.
 * Each param also gets its raw value span in the original input (for highlighting).
 * Returns null if it isn't UPI.
 */
export function parseUpi(raw) {
  const s = (raw || '').trim();
  const lead = (raw || '').indexOf(s);
  if (VPA_RE.test(s)) {
    return { pa: s.toLowerCase(), pn: null, am: null, tn: null, cu: null, spans: { pa: { start: lead, end: lead + s.length } } };
  }
  if (!/^upi:\/\/(pay|mandate|collect)\b/i.test(s)) return null;
  const q = s.indexOf('?');
  if (q < 0) return null;
  const out = { spans: {} };
  let pos = q + 1;
  for (const part of s.slice(q + 1).split('&')) {
    const eq = part.indexOf('=');
    const key = (eq < 0 ? part : part.slice(0, eq)).toLowerCase();
    const rawVal = eq < 0 ? '' : part.slice(eq + 1);
    let val;
    try {
      val = decodeURIComponent(rawVal.replace(/\+/g, ' '));
    } catch {
      val = rawVal;
    }
    if (key && !(key in out)) {
      out[key] = val;
      out.spans[key] = { start: lead + pos + eq + 1, end: lead + pos + part.length };
    }
    pos += part.length + 1;
  }
  if (!out.pa) return null;
  out.pa = out.pa.toLowerCase();
  for (const k of ['pn', 'am', 'tn', 'cu']) out[k] ??= null;
  return out;
}

// UPI IDs that impersonate a desk: refund.support@ybl, kyc.helpdesk@okaxis…
const SUPPORT_ID_RE = /(refund|support|helpdesk|help\.?desk|customer\.?care|care|reward|cashback|lottery|kyc|official|claim)/i

const PERSONAL_HANDLES = new Set([
  'ybl', 'ibl', 'axl', 'apl', 'okaxis', 'okhdfcbank', 'okicici', 'oksbi', 'paytm', 'ptyes', 'ptaxis', 'pthdfc', 'ptsbi',
  'upi', 'freecharge', 'jupiteraxis', 'slc', 'fam', 'naviaxis', 'yapl', 'abfspay', 'waaxis', 'wahdfcbank', 'wasbi', 'waicici',
]);

/** Does the VPA belong to (or obviously route to) the claimed brand? */
function vpaMatchesBrand(vpa, brand) {
  const handle = vpa.split('@')[1];
  // Consumer app handles (@ybl, @oksbi...) are open to anyone, so "sbirefund@ybl" proves nothing.
  // Only a merchant handle of the brand itself (e.g. @sbi, @hdfcbank) counts.
  if (PERSONAL_HANDLES.has(handle)) return false;
  return brand.keywords.some((k) => handle.includes(k));
}

export function checkUpi(raw, { lang = 'en', reports = DEFAULT_REPORTS } = {}) {
  const p = parseUpi(raw);
  if (!p) return null;
  const flags = [];
  const span = (k) => (p.spans[k] ? [{ ...p.spans[k], text: raw.slice(p.spans[k].start, p.spans[k].end) }] : []);
  const [local, handle] = p.pa.split('@');

  // Payee name vs VPA
  if (p.pn) {
    const nameTokens = p.pn.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
    const brand = closestBrand(nameTokens.trim().split(/\s+/).join('.') + '.x'); // reuse brand keyword matcher
    const claimsBrand = brand && brand.distance === 0 ? brand.brand : null;
    const claimsOrg = findAll(p.pn, ORG_RE).length > 0;
    let mismatch = null;
    if (claimsBrand && !vpaMatchesBrand(p.pa, claimsBrand)) {
      mismatch = `Name says "${p.pn}" (${claimsBrand.name}) but the money goes to ${p.pa}, which is not a ${claimsBrand.name} account.`;
    } else if (!claimsBrand && claimsOrg && (PERSONAL_HANDLES.has(handle) || /\d{8,}/.test(local))) {
      mismatch = `Name says "${p.pn}" but ${p.pa} looks like a personal UPI ID, not an organisation.`;
    }
    if (mismatch) flags.push(makeFlag('upi_name_mismatch', { lang, matches: [...span('pn'), ...span('pa')], detail: mismatch }));
  } else if (PERSONAL_HANDLES.has(handle) && SUPPORT_ID_RE.test(local)) {
    // No payee name, but the ID itself pretends to be a desk ("refund.support@ybl"): anyone can register that.
    flags.push(
      makeFlag('upi_name_mismatch', {
        lang,
        matches: span('pa'),
        detail: `"${local}" sounds like a support / refund desk, but @${handle} is a personal app handle anyone can register.`,
      }),
    );
  }

  // Seen in reports
  const reported = reportsFor({ upiId: p.pa }, reports);
  if (reported.length) {
    const w = Math.min(50, 35 + 5 * (reported.length - 1));
    flags.push(makeFlag('upi_reported', { lang, weight: w, matches: span('pa'), detail: `Reported ${reported.length} time${reported.length > 1 ? 's' : ''}.` }));
  }

  // Long random digit runs (10 digits alone is usually a phone-number VPA, which is normal)
  const digits = (local.match(/\d+/g) || []).sort((a, b) => b.length - a.length)[0] || '';
  if (digits.length >= 11 || (digits.length >= 5 && /[a-z]/i.test(local) && digits.length !== 10)) {
    flags.push(makeFlag('upi_random_vpa', { lang, matches: span('pa'), detail: `"${local}" contains a long string of digits.` }));
  }

  const amount = p.am != null ? parseFloat(p.am) : NaN;
  if (amount > 0) {
    flags.push(
      makeFlag('upi_prefilled_amount', {
        lang,
        matches: span('am'),
        detail: `Paying sends ₹${amount.toLocaleString('en-IN')} from YOUR account. You never need to pay or enter a PIN to receive money.`,
      }),
    );
  }

  if (p.tn && findAll(p.tn, BAIT_RE).length) {
    flags.push(makeFlag('upi_note_bait', { lang, matches: span('tn'), detail: `Payment note: "${p.tn}"` }));
  }

  return {
    flags,
    scamType: mostCommonType(reported) || (flags.length ? 'upi_refund' : null),
    parsed: { pa: p.pa, pn: p.pn, am: p.am, tn: p.tn, cu: p.cu, handle, reportCount: reported.length },
  };
}
