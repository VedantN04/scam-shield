import phrases from '../data/phrases.js';
import { makeFlag } from './flags.js';
import { ADVANCE_FEE, PIN_TO_RECEIVE, TACTIC_KEYWORDS, TASK_BAIT, TASK_SUPPORT, TYPE_KEYWORDS } from './keywords.js';
import { EXTRA_RULES } from './extraRules.js';
import { analyseContext } from './context.js';
import { checkUrl } from './url.js';
import { findAll, keywordRegex, mergeSpans, tokenize, wordsMatch } from './util.js';

const TACTICS = ['urgency', 'threat', 'otp_request', 'reward'];

// Function words ignored when fuzzy-matching phrases.
const STOPWORDS = new Set(
  (
    'a an the your you yours to of in on for and or is are was will be been being our us we with has have this that it ' +
    'my me at by from after before into as can may please do not any all its their them they he she his her ' +
    'ka ki ke ko se mein me par hai hain ho aur ne kar karo karne liye ka hi ' +
    'का की के को से में पर है हैं हो और ने कर करें आप आपका आपकी आपके हमें दिया जाएगा जाएगी जाएंगे लिए ' +
    'आणि तुमचे तुमची तुमचा तुमच्या तुम्हाला केले जाईल करा आहे व ला ने चा ची चे'
  ).split(/\s+/),
);

// Precompile phrases: [{ locale, scamType, tactic, text, words }]
const PHRASES = Object.entries(phrases).flatMap(([locale, types]) =>
  Object.entries(types).flatMap(([scamType, tactics]) =>
    Object.entries(tactics).flatMap(([tactic, list]) =>
      list.map((text) => ({
        locale,
        scamType,
        tactic,
        text,
        words: [...new Set(tokenize(text).map((t) => t.word).filter((w) => !STOPWORDS.has(w)))],
      })),
    ),
  ),
);

const KW_RE = Object.fromEntries(Object.entries(TACTIC_KEYWORDS).map(([k, v]) => [k, keywordRegex(v)]));
const ADVANCE_FEE_RE = keywordRegex(ADVANCE_FEE)
const TASK_BAIT_RE = keywordRegex(TASK_BAIT)
const TASK_SUPPORT_RE = keywordRegex(TASK_SUPPORT)
const EXTRA_RE = EXTRA_RULES.map((r) => ({ ...r, re: keywordRegex(r.keywords) }));
const TYPE_RE = Object.fromEntries(Object.entries(TYPE_KEYWORDS).map(([k, v]) => [k, keywordRegex(v)]));

/**
 * Fuzzy phrase match: >=60% of the phrase's content words (min 2) appear
 * within a window of about twice the phrase length. Returns spans per phrase.
 */
export function matchPhrases(text, phraseList = PHRASES) {
  const toks = tokenize(text);
  // Sentence index per token, so a fuzzy phrase match never spans several sentences.
  let sent = 0;
  toks.forEach((t, k) => {
    // sentence punctuation, or a blanked-out link (long run of spaces) ends the window
    if (k && /[.!?।\n]|\s{4,}/.test(text.slice(toks[k - 1].end, t.start))) sent++;
    t.sent = sent;
  });
  const hits = [];
  for (const ph of phraseList) {
    const need = Math.max(2, Math.ceil(ph.words.length * 0.6));
    if (ph.words.length < 2) continue;
    const win = ph.words.length * 2 + 2;
    for (let i = 0; i < toks.length; i++) {
      if (!ph.words.some((w) => wordsMatch(w, toks[i].word))) continue;
      const found = new Set();
      let last = i;
      for (let j = i; j < Math.min(toks.length, i + win) && toks[j].sent === toks[i].sent; j++) {
        const w = ph.words.find((pw) => !found.has(pw) && wordsMatch(pw, toks[j].word));
        if (w) {
          found.add(w);
          last = j;
        }
      }
      if (found.size >= need) {
        hits.push({ ...ph, score: found.size / ph.words.length, start: toks[i].start, end: toks[last].end });
        i = last; // don't re-match inside the same span
      }
    }
  }
  return hits;
}

// URLs inside text: with scheme, www., or bare domain with a common TLD.
const LINK_RE =
  /(?:https?:\/\/|www\.)[^\s<>"'()]+|(?<![\p{L}\p{N}@.\/-])(?:[a-z0-9-]+\.)+(?:com|in|net|org|co|io|xyz|top|club|online|site|info|live|buzz|icu|tk|ml|ga|cf|gq|link|click|ly|gl|at|me|app|shop|vip|loan|win|cc|gd|id|sbs|cfd|support|help|invalid)(?:\/[^\s<>"'()]*)?(?![\p{L}\p{N}])/giu;

export function extractLinks(text) {
  return findAll(text, LINK_RE)
    .map((m) => {
      const trimmed = m.text.replace(/[.,;:!?)\]}'"]+$/, '');
      return { start: m.start, end: m.start + trimmed.length, text: trimmed };
    })
    .filter((m) => m.text.length > 4);
}

/** OTP/PIN mentions that are actually requests (verb nearby, no "do not share"). */
function otpRequests(text) {
  const out = [];
  for (const m of findAll(text, KW_RE.otp_mention)) {
    if (/^pin$/i.test(m.text) && /^\s*code/i.test(text.slice(m.end))) continue; // postal PIN code
    const lo = Math.max(0, m.start - 50);
    const windowText = text.slice(lo, Math.min(text.length, m.end + 50));
    if (!new RegExp(KW_RE.otp_verb.source, 'giu').test(windowText)) continue;
    if (new RegExp(KW_RE.otp_negation.source, 'giu').test(windowText)) continue;
    out.push(m);
  }
  return out;
}

/** Per-type keyword + phrase score. Returns { type, scores } (type null if nothing). */
export function scoreScamTypes(text, phraseHits = matchPhrases(text)) {
  const scores = Object.fromEntries(Object.keys(TYPE_KEYWORDS).map((t) => [t, 0]));
  for (const [t, re] of Object.entries(TYPE_RE)) scores[t] += findAll(text, re).length;
  for (const h of phraseHits) scores[h.scamType] = (scores[h.scamType] || 0) + 2 * h.score;
  const [best, val] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return { type: val > 0 ? best : null, scores };
}

/**
 * Text rules. Returns flags + parsed info; scoring/finalizing happens in index.js.
 */
export function checkText(text, { lang = 'en' } = {}) {
  const links = extractLinks(text);
  // Mask links so words inside URLs ("kyc-update") don't count as tactics.
  const masked = links.reduce((s, l) => s.slice(0, l.start) + ' '.repeat(l.end - l.start) + s.slice(l.end), text);
  const phraseHits = matchPhrases(masked);
  const spans = { urgency: [], threat: [], otp_request: [], reward: [] };

  spans.urgency.push(...findAll(masked, KW_RE.urgency));
  spans.threat.push(...findAll(masked, KW_RE.threat));
  spans.reward.push(...findAll(masked, KW_RE.reward));
  spans.otp_request.push(...otpRequests(masked));
  for (const h of phraseHits) {
    // A phrase hit for otp_request still needs to pass the negation check.
    if (h.tactic === 'otp_request' && new RegExp(KW_RE.otp_negation.source, 'iu').test(masked.slice(Math.max(0, h.start - 30), h.end))) continue;
    spans[h.tactic].push({ start: h.start, end: h.end, text: text.slice(h.start, h.end) });
  }

  const flags = [];
  for (const t of TACTICS) {
    if (spans[t].length) flags.push(makeFlag(t, { lang, matches: mergeSpans(spans[t], text) }));
  }

  const pinSpans = PIN_TO_RECEIVE.flatMap((re) => findAll(masked, re));
  if (pinSpans.length) {
    flags.push(makeFlag('pin_to_receive', { lang, matches: mergeSpans(pinSpans, text) }));
  }

  // Job / task scams: pay-first "advance fee" and easy-money task bait.
  const feeSpans = findAll(masked, ADVANCE_FEE_RE);
  if (feeSpans.length) flags.push(makeFlag('advance_fee', { lang, matches: mergeSpans(feeSpans, text) }));
  const baitSpans = findAll(masked, TASK_BAIT_RE);
  if (baitSpans.length) {
    baitSpans.push(...findAll(masked, TASK_SUPPORT_RE));
    const merged = mergeSpans(baitSpans, text);
    // +20 for the first signal, +10 for each further distinct one (part-time + ₹/day + rating + Telegram…), max 40.
    const weight = Math.min(40, 20 + 10 * (merged.length - 1));
    flags.push(makeFlag('task_bait', { lang, matches: merged, weight, detail: `${merged.length} easy-money signal${merged.length > 1 ? 's' : ''}: ${merged.map((m) => `“${m.text}”`).join(', ')}` }));
  }

  // Wider coverage: device security, remote access, money lost, customer care, loans, sextortion, investment, lottery, delivery, Aadhaar/PAN.
  const extraBoost = {};
  for (const r of EXTRA_RE) {
    const hits = findAll(masked, r.re);
    if (!hits.length) continue;
    const merged = mergeSpans(hits, text);
    flags.push(makeFlag(r.id, { lang, matches: merged }));
    if (r.type) extraBoost[r.type] = (extraBoost[r.type] || 0) + 3 * merged.length;
  }

  const urlResults = [];
  if (links.length) {
    flags.push(makeFlag('link_in_message', { lang, matches: links.map((l) => ({ ...l })) }));
    for (const l of links) {
      const r = checkUrl(l.text, { lang, offset: l.start });
      urlResults.push(r.parsed);
      for (const f of r.flags) {
        const existing = flags.find((x) => x.id === f.id);
        if (existing) existing.matches = mergeSpans([...existing.matches, ...f.matches], text);
        else flags.push(f);
      }
    }
  }

  const { scores } = scoreScamTypes(masked, phraseHits);
  scores.job_task += 3 * (feeSpans.length + baitSpans.length); // job rules are strong evidence for job_task
  for (const [t, v] of Object.entries(extraBoost)) scores[t] = (scores[t] || 0) + v; // so do the rules above
  const [topType, topScore] = Object.entries(scores).sort((x, y) => y[1] - x[1])[0];
  const type = topScore > 0 ? topType : null;
  // Statement analysis: what each sentence is doing (asking, warning, asking a question, stating).
  const ctx = analyseContext(masked, flags);
  if (ctx.pressured) {
    const ask = text.slice(ctx.pressured.start, ctx.pressured.end);
    flags.push(makeFlag('pressured_request', { lang, detail: `It asks you to act under pressure: “${ask.length > 90 ? ask.slice(0, 87) + '…' : ask}”` }));
  }

  return {
    flags,
    scamType: flags.length ? type : null,
    parsed: {
      // how each sentence was read (shown in the UI so the score is explainable)
      sentences: ctx.sentences.map((x) => ({ text: text.slice(x.start, x.end), kind: x.kind })),
      links: urlResults.filter(Boolean).map((p) => ({ url: p.raw, hostname: p.hostname, closestBrand: p.closestBrand || null })),
      phraseHits: phraseHits.map(({ locale, scamType, tactic, text: phrase, score }) => ({ locale, scamType, tactic, phrase, score: +score.toFixed(2) })),
      typeScores: scores,
    },
  };
}
