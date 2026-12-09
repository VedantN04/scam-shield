import seedReports from '../data/seedReports.json' with { type: 'json' };
import { makeFlag } from './flags.js';
import { extractLinks } from './text.js';
import { parseUrl } from './url.js';
import { jaccard, wordSet } from './util.js';

export const DEFAULT_REPORTS = seedReports;

/** "upi-refund" -> "upi_refund" so report types line up with phrases.js keys. */
export const normType = (t) => (t ? String(t).replace(/-/g, '_') : null);

// Accepts the shared Report shape ({ upiId, phone, url, messageText, scamType, ... } from store.js getReports())
// and Akshita's seed shape ({ message, type, createdAt }).
const msgOf = (r) => r.messageText ?? r.message ?? '';
const typeOf = (r) => normType(r.scamType ?? r.type);

/** Normalise any phone string to +<cc><number>; Indian numbers get +91. Returns null if no digits. */
export function normalizePhone(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  let d = s.replace(/\D/g, '');
  if (!d) return null;
  if (s.startsWith('+')) return '+' + d;
  if (d.startsWith('00')) return '+' + d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) return '+91' + d;
  if (d.length === 12 && d.startsWith('91')) return '+' + d;
  return '+' + d;
}

export const normVpa = (v) => (v ? String(v).trim().toLowerCase() : null);

/** Hostname without www. — full host, not registrable domain, so shared hosts (*.vercel.app) don't cross-match. */
export const hostKey = (h) => (h ? h.replace(/^www\./, '') : null);

function reportDomains(r) {
  const urls = extractLinks(msgOf(r)).map((l) => l.text);
  if (r.url) urls.push(r.url);
  return urls.map((u) => hostKey(parseUrl(u)?.hostname)).filter(Boolean);
}

const toSimilar = (r, similarity, matchedOn) => ({
  id: r.id,
  similarity: +similarity.toFixed(2),
  matchedOn,
  scamType: typeOf(r),
  messageText: msgOf(r),
  reportedAt: r.createdAt ?? r.reportedAt ?? r.timestamp ?? null,
});

/**
 * Top-3 similar reports: Jaccard on word sets (> 0.3), plus exact matches on upiId / phone / URL domain (similarity 1).
 * @param {{ text?: string, upiId?: string, phone?: string, domains?: string[] }} q
 */
export function findSimilarReports(q, reports = DEFAULT_REPORTS, { limit = 3, threshold = 0.3 } = {}) {
  const words = q.text ? wordSet(q.text) : null;
  const vpa = normVpa(q.upiId);
  const phone = normalizePhone(q.phone);
  const domains = new Set((q.domains || []).map(hostKey));
  const out = [];
  for (const r of reports) {
    let best = null;
    if (vpa && normVpa(r.upiId) === vpa) best = toSimilar(r, 1, 'upiId');
    else if (phone && normalizePhone(r.phone) === phone) best = toSimilar(r, 1, 'phone');
    else if (domains.size && reportDomains(r).some((d) => domains.has(d))) best = toSimilar(r, 1, 'domain');
    if (!best && words) {
      const sim = jaccard(words, wordSet(msgOf(r)));
      if (sim > threshold) best = toSimilar(r, sim, 'text');
    }
    if (best) out.push(best);
  }
  return out.sort((a, b) => b.similarity - a.similarity || String(b.reportedAt).localeCompare(String(a.reportedAt))).slice(0, limit);
}

/** Reports matching an identifier, for counts / most-common type. */
export function reportsFor({ upiId, phone }, reports = DEFAULT_REPORTS) {
  const vpa = normVpa(upiId);
  const p = normalizePhone(phone);
  return reports.filter((r) => (vpa && normVpa(r.upiId) === vpa) || (p && normalizePhone(r.phone) === p));
}

export function mostCommonType(list) {
  const counts = {};
  for (const r of list) {
    const t = typeOf(r);
    if (t) counts[t] = (counts[t] || 0) + 1;
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : null;
}

/** Flag for "message closely matches a known report" (text inputs). */
export function similarReportFlag(similar, lang) {
  const top = similar.find((s) => s.matchedOn === 'text' && s.similarity >= 0.5) || similar.find((s) => s.matchedOn === 'domain');
  if (!top) return null;
  const what = top.matchedOn === 'domain' ? 'contains a link domain seen in' : `is ${Math.round(top.similarity * 100)}% similar to`;
  return makeFlag('similar_report', { lang, detail: `This message ${what} a reported ${top.scamType ? top.scamType.replace(/_/g, ' ') + ' ' : ''}scam.` });
}
