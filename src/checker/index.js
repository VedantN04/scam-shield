// Real checker entry point. Same signature/result shape as ./mock.js (see the typedefs there).
import { detectType } from './detect.js';
import { levelOf } from './flags.js';
import { checkPhone } from './phone.js';
import { DEFAULT_REPORTS, findSimilarReports, similarReportFlag } from './reports.js';
import { checkText } from './text.js';
import { checkUpi } from './upi.js';
import { checkUrl, parseUrl } from './url.js';
import { mergeSpans } from './util.js';

export { detectType };
export { decodeQr } from './qr.js';
export { segmentText } from './segments.js';

function finalize(type, input, { flags, scamType = null, parsed = null, similarReports = [] }) {
  flags.sort((a, b) => b.weight - a.weight);
  const score = Math.min(100, flags.reduce((s, f) => s + f.weight, 0));
  const highlights = mergeSpans(
    flags.flatMap((f) => f.matches.map((m) => ({ ...m, flagIds: [f.id] }))),
    input,
  );
  // matched=false: no rule fired. The UI must show "couldn't match a known pattern", never "safe".
  return { type, input, score, risk: levelOf(score, flags), matched: flags.length > 0, scamType, flags, highlights, similarReports, parsed };
}

function runText(value, lang, reports) {
  const r = checkText(value, { lang });
  const domains = r.parsed.links.map((l) => l.hostname).filter(Boolean);
  const similar = findSimilarReports({ text: value, domains }, reports);
  const f = similarReportFlag(similar, lang);
  if (f) r.flags.push(f);
  // Scam type: a close report wins, otherwise keyword/phrase scoring.
  const close = similar.find((s) => s.matchedOn === 'text' && s.similarity >= 0.5);
  const scamType = close?.scamType || (r.flags.length ? r.scamType : null);
  return finalize('text', value, { ...r, scamType, similarReports: similar });
}

function runUrl(value, lang, reports) {
  const r = checkUrl(value, { lang });
  if (!r.parsed) return null;
  const similar = findSimilarReports({ domains: [r.parsed.hostname] }, reports);
  const f = similarReportFlag(similar, lang);
  if (f) r.flags.push(f);
  return finalize('url', value, {
    flags: r.flags,
    scamType: similar[0]?.scamType || (r.flags.length ? 'phishing' : null),
    parsed: r.parsed,
    similarReports: similar,
  });
}

/**
 * Analyze any user input. Pure — pass in data from src/store.js:
 *
 *   import { analyze } from './checker/index.js'
 *   import { getReports, getBlocked } from './store.js'
 *   const result = await analyze(input, { reports: getReports(), blocked: getBlocked(), lang })
 *
 * @param {string} input  text, URL, upi:// string / VPA, phone number, or decoded QR text
 * @param {{
 *   type?: 'text'|'url'|'upi'|'phone',   // auto-detected if omitted
 *   lang?: 'en'|'hi'|'mr',               // label/explanation language (default 'en')
 *   reports?: object[],                  // shared Report objects; defaults to src/data/seedReports.json when omitted
 *   blocked?: Array<string|object>,      // user's block list (getBlocked()); `blocklist` also accepted
 * }} [opts]
 */
export function analyzeSync(input, { type, lang = 'en', reports, blocked, blocklist } = {}) {
  reports = Array.isArray(reports) ? reports : DEFAULT_REPORTS;
  const block = Array.isArray(blocked) ? blocked : Array.isArray(blocklist) ? blocklist : [];
  const value = typeof input === 'string' ? input : String(input ?? '');
  let t = type || detectType(value);
  // QR codes / pasted strings that are really URLs get URL rules.
  if (t === 'upi' && parseUrl(value) && !/^upi:/i.test(value.trim()) && !/^[^/]*@[^/]*$/.test(value.trim())) t = 'url';

  if (t === 'url') return runUrl(value, lang, reports) || runText(value, lang, reports);

  if (t === 'upi') {
    const r = checkUpi(value, { lang, reports });
    if (!r) return runText(value, lang, reports);
    const similar = findSimilarReports({ upiId: r.parsed.pa, text: r.parsed.tn || undefined }, reports);
    return finalize('upi', value, { ...r, similarReports: similar });
  }

  if (t === 'phone') {
    const r = checkPhone(value, { lang, reports, blocklist: block });
    if (!r) return runText(value, lang, reports);
    const similar = findSimilarReports({ phone: r.parsed.normalized }, reports);
    return finalize('phone', value, { ...r, similarReports: similar });
  }

  return runText(value, lang, reports);
}

/** @returns {Promise<CheckResult>} (shape documented in ./mock.js) */
export async function analyze(input, opts) {
  return analyzeSync(input, opts);
}

// Aliases (older name).
export const checkInput = analyze;
export const checkInputSync = analyzeSync;

export default analyze;
