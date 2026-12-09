import { makeFlag } from './flags.js';
import { DEFAULT_REPORTS, mostCommonType, normalizePhone, reportsFor } from './reports.js';

export { normalizePhone };

// Country codes common in scam calls/WhatsApp messages targeting India.
export const SCAM_CODES = { '+92': 'Pakistan', '+855': 'Cambodia', '+63': 'Philippines', '+234': 'Nigeria', '+84': 'Vietnam' };

/**
 * @param {string} raw
 * @param {{ lang?: string, reports?: object[], blocklist?: Array<string|{phone?:string,number?:string,value?:string}> }} opts
 *   blocklist = user's local block list (getBlocked()); strings or objects, any phone format
 */
export function checkPhone(raw, { lang = 'en', reports = DEFAULT_REPORTS, blocklist = [] } = {}) {
  const normalized = normalizePhone(raw);
  if (!normalized) return null;
  const flags = [];
  const isIndian = normalized.startsWith('+91');
  const national = isIndian ? normalized.slice(3) : null;

  const reported = reportsFor({ phone: normalized }, reports);
  const scamType = mostCommonType(reported);
  if (reported.length) {
    flags.push(
      makeFlag('phone_reported', {
        lang,
        weight: Math.min(45, 25 + 5 * (reported.length - 1)),
        detail: `Reported ${reported.length} time${reported.length > 1 ? 's' : ''}${scamType ? `, mostly for ${scamType.replace(/_/g, ' ')} scams` : ''}.`,
      }),
    );
  }

  const blockedNum = (b) => (b && typeof b === 'object' ? b.phone ?? b.number ?? b.value : b);
  if (blocklist.some((b) => normalizePhone(blockedNum(b)) === normalized)) flags.push(makeFlag('phone_blocked', { lang }));

  const code = Object.keys(SCAM_CODES)
    .sort((a, b) => b.length - a.length)
    .find((c) => normalized.startsWith(c));
  if (code) flags.push(makeFlag('phone_foreign_code', { lang, detail: `${code} is ${SCAM_CODES[code]}.` }));

  let kind = isIndian ? 'other' : 'foreign';
  if (isIndian) {
    if (/^140\d{7}$/.test(national)) {
      kind = 'telemarketing';
      flags.push(makeFlag('phone_telemarketing', { lang, detail: '140-series numbers are registered for promotional calls.' }));
    } else if (/^[6-9]\d{9}$/.test(national)) {
      kind = 'mobile';
    } else if (/^[1-5]\d{9}$/.test(national)) {
      kind = 'landline';
    } else {
      kind = 'invalid';
      flags.push(makeFlag('phone_invalid', { lang, detail: `${normalized} doesn't match the +91 XXXXX XXXXX mobile format.` }));
    }
  }

  return {
    flags,
    scamType,
    parsed: { normalized, countryCode: code || (isIndian ? '+91' : null), isIndian, kind, reportCount: reported.length, inBlocklist: flags.some((f) => f.id === 'phone_blocked') },
  };
}
