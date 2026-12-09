import brands from '../data/brands.js';
import { makeFlag } from './flags.js';
import { levenshtein } from './util.js';

export const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'club', 'online', 'site', 'info', 'live', 'buzz', 'icu', 'cyou', 'rest', 'tk', 'ml', 'ga', 'cf',
  'gq', 'work', 'click', 'link', 'loan', 'win', 'vip', 'monster', 'sbs', 'cfd', 'bond', 'support', 'help', 'zip', 'mov',
]);

export const SHORTENERS = new Set([
  'bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rb.gy', 'ow.ly', 'shorturl.at',
  'tiny.cc', 'rebrand.ly', 't.ly', 's.id', 'v.gd', 'bit.do', 'shorte.st', 'adf.ly', 'tny.im', 'lnkd.in',
]);

// Two-level public suffixes we care about (enough for Indian + common domains; no full PSL).
const MULTI_SUFFIXES = new Set([
  'co.in', 'gov.in', 'org.in', 'net.in', 'ac.in', 'edu.in', 'nic.in', 'res.in', 'firm.in', 'ind.in', 'gen.in',
  'co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'com.au', 'co.jp', 'com.br', 'com.sg', 'com.pk', 'com.ph', 'com.ng', 'com.vn',
]);

/** Short brand keywords to look for inside domains (her brands.js has names + domains only). */
const BRAND_ALIASES = {
  'State Bank of India': ['sbi', 'onlinesbi', 'yonosbi'],
  'HDFC Bank': ['hdfc', 'hdfcbank'],
  'ICICI Bank': ['icici', 'icicibank'],
  'Axis Bank': ['axisbank'],
  'Kotak Mahindra Bank': ['kotak'],
  Paytm: ['paytm'],
  PhonePe: ['phonepe'],
  'Google Pay': ['gpay', 'googlepay'],
  'Amazon India': ['amazon'],
  Flipkart: ['flipkart'],
  'India Post': ['indiapost'],
  'Income Tax Department': ['incometax', 'incometaxindia'],
  'MSEDCL / Mahavitaran': ['mahadiscom', 'mahavitaran', 'msedcl'],
  BESCOM: ['bescom'],
  TANGEDCO: ['tangedco'],
  'Tata Power': ['tatapower'],
};

// Legit sister domains not in brands.js, so they don't get flagged as impersonation.
const EXTRA_OFFICIAL = [
  'google.com', 'amazon.com', 'amazonaws.com', 'sbicard.com', 'sbilife.co.in', 'sbimf.com', 'hdfclife.com',
  'hdfcfund.com', 'icicidirect.com', 'iciciprulife.com', 'icicilombard.com', 'kotaksecurities.com', 'paytmbank.com',
  'paytmmoney.com', 'flipkart.net', 'yonobusiness.sbi',
];

export function registrableDomain(host) {
  const labels = host.split('.').filter(Boolean);
  if (labels.length <= 2) return labels.join('.');
  const last2 = labels.slice(-2).join('.');
  return MULTI_SUFFIXES.has(last2) ? labels.slice(-3).join('.') : last2;
}

const BRAND_LIST = Object.entries(brands)
  .filter(([, v]) => Array.isArray(v))
  .flatMap(([, list]) => list)
  .map((b) => ({
    name: b.name,
    domains: b.officialDomains,
    keywords: BRAND_ALIASES[b.name] || [b.officialDomains[0].split('.')[0]],
  }));

const OFFICIAL_DOMAINS = [...BRAND_LIST.flatMap((b) => b.domains), ...EXTRA_OFFICIAL];

const isOfficial = (host) => {
  const reg = registrableDomain(host);
  return OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith('.' + d) || reg === registrableDomain(d));
};

const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * Parse a URL-ish string. Returns null if it doesn't look like a URL.
 * hostStart/hostEnd are offsets of the host in the ORIGINAL string (for highlighting).
 */
export function parseUrl(raw) {
  const s = raw.trim();
  const lead = raw.indexOf(s);
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(s);
  let u;
  try {
    u = new URL(hasScheme ? s : 'http://' + s);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol) || !u.hostname) return null;
  // locate raw host in the original text: after scheme and optional userinfo
  const m = s.match(/^(?:[a-z][a-z0-9+.-]*:\/\/)?(?:([^@/?#]*)@)?(\[[^\]]+\]|[^/:?#]+)/i);
  const hostStart = lead + (m ? m[0].length - m[2].length : 0);
  const host = u.hostname.toLowerCase();
  const tld = host.includes('.') ? host.split('.').pop() : '';
  return {
    raw: s,
    hasScheme,
    protocol: u.protocol,
    hostname: host,
    rawHost: m ? m[2] : host,
    hostStart,
    hostEnd: hostStart + (m ? m[2].length : host.length),
    userinfo: m && m[1] != null ? m[1] : null,
    userinfoStart: lead + (m && m[1] != null ? s.indexOf(m[1]) : -1),
    registrable: registrableDomain(host),
    tld,
    path: u.pathname + u.search,
  };
}

/** Tokens of the host for brand matching: labels, and labels split on '-' and digits. */
function hostTokens(host) {
  const labels = host.split('.');
  const toks = new Set();
  labels.slice(0, -1).forEach((l) => {
    toks.add(l);
    l.split(/[-\d]+/).filter(Boolean).forEach((t) => toks.add(t));
  });
  return [...toks];
}

/** Closest brand by keyword; returns { brand, keyword, token, distance } or null. */
export function closestBrand(host) {
  let best = null;
  for (const tok of hostTokens(host)) {
    for (const b of BRAND_LIST) {
      for (const kw of b.keywords) {
        let d;
        if (tok === kw || (kw.length >= 5 && tok.includes(kw))) d = 0;
        else if (Math.abs(tok.length - kw.length) <= 2) d = levenshtein(tok, kw);
        else continue;
        if (!best || d < best.distance) best = { brand: b, keyword: kw, token: tok, distance: d };
      }
    }
  }
  return best;
}

// Levenshtein threshold: <=2 per spec, but short keywords only allow 1 ("paytm"~"party" is 2).
const maxDistance = (kw) => (kw.length >= 6 ? 2 : 1);

/**
 * Run URL rules. `offset` shifts match positions (used when the URL sits inside a message).
 * @returns {{ flags: Flag[], parsed: object|null }}
 */
export function checkUrl(raw, { lang = 'en', offset = 0 } = {}) {
  const p = parseUrl(raw);
  if (!p) return { flags: [], parsed: null };
  const flags = [];
  const at = (start, end) => [{ start: start + offset, end: end + offset, text: raw.slice(start, end) }];
  const hostSpan = at(p.hostStart, p.hostEnd);

  if (p.hasScheme && p.protocol === 'http:') {
    const i = raw.toLowerCase().indexOf('http:');
    flags.push(makeFlag('http_link', { lang, matches: at(i, i + 5) }));
  }

  const isIp = IPV4_RE.test(p.hostname) || p.hostname.startsWith('[');
  if (isIp) flags.push(makeFlag('ip_link', { lang, matches: hostSpan, detail: `Opens ${p.hostname} directly instead of a named website.` }));

  if (p.userinfo != null) {
    const i = raw.indexOf('@', p.userinfoStart);
    flags.push(
      makeFlag('at_symbol', {
        lang,
        matches: at(p.userinfoStart, i + 1),
        detail: `This link actually opens "${p.hostname}", not "${p.userinfo}".`,
      }),
    );
  }

  if (p.hostname.includes('xn--')) {
    flags.push(makeFlag('punycode', { lang, matches: hostSpan, detail: `Encoded address: ${p.hostname}` }));
  }

  if (!isIp) {
    if (SHORTENERS.has(p.hostname) || SHORTENERS.has(p.registrable)) {
      flags.push(makeFlag('shortener', { lang, matches: hostSpan, detail: `${p.registrable} hides where the link really goes.` }));
    }
    if (SUSPICIOUS_TLDS.has(p.tld)) {
      const i = p.rawHost.toLowerCase().lastIndexOf('.' + p.tld);
      const s = i >= 0 ? p.hostStart + i : p.hostStart;
      flags.push(makeFlag('suspicious_tld', { lang, matches: at(s, s + p.tld.length + 1), detail: `".${p.tld}" domains are cheap and often used for throwaway scam sites.` }));
    }

    if (!isOfficial(p.hostname)) {
      const c = closestBrand(p.hostname);
      if (c && c.distance <= maxDistance(c.keyword)) {
        const ti = p.rawHost.toLowerCase().indexOf(c.token);
        const m = ti >= 0 ? at(p.hostStart + ti, p.hostStart + ti + c.token.length) : hostSpan;
        const official = c.brand.domains[0];
        if (c.distance === 0) {
          flags.push(
            makeFlag('brand_impersonation', {
              lang,
              matches: m,
              detail: `Uses the name "${c.keyword}" but ${p.hostname} is not an official ${c.brand.name} site (${c.brand.domains.join(', ')}).`,
            }),
          );
        } else {
          flags.push(
            makeFlag('lookalike_domain', {
              lang,
              matches: m,
              detail: `"${c.token}" is ${c.distance} letter${c.distance > 1 ? 's' : ''} away from "${c.keyword}" (${c.brand.name}, official: ${official}).`,
            }),
          );
        }
        p.closestBrand = { name: c.brand.name, domain: official, keyword: c.keyword, distance: c.distance };
      }
    }
  }
  p.isOfficial = isOfficial(p.hostname);
  return { flags, parsed: p };
}
