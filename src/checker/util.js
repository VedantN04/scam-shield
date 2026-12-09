// Small pure helpers shared by the checker modules.

const WORD_RE = /[\p{L}\p{M}\p{N}]+/gu;

/** Split into word tokens with original offsets. */
export function tokenize(text) {
  const out = [];
  for (const m of text.matchAll(WORD_RE)) {
    out.push({ word: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length });
  }
  return out;
}

export const wordSet = (text) => new Set(tokenize(text).map((t) => t.word));

/** Loose word equality: exact, or long shared prefix ("blocked" ~ "block", "verify" ~ "verification"). */
export function wordsMatch(a, b) {
  if (a === b) return true;
  const min = Math.min(a.length, b.length);
  if (min < 4) return false;
  let i = 0;
  while (i < min && a[i] === b[i]) i++;
  return i >= 4 && i >= 0.75 * min;
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

export function jaccard(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter++;
  return inter / (setA.size + setB.size - inter);
}

/** All matches of a global regex as {start, end, text}. */
export function findAll(text, re) {
  const out = [];
  for (const m of text.matchAll(re)) {
    if (!m[0]) continue;
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return out;
}

/** Sort + merge overlapping spans; `text` re-sliced from source. Keeps union of flagIds if present. */
export function mergeSpans(spans, source) {
  const sorted = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const s of sorted) {
    const last = out[out.length - 1];
    if (last && s.start <= last.end) {
      last.end = Math.max(last.end, s.end);
      if (s.flagIds) for (const id of s.flagIds) if (!last.flagIds.includes(id)) last.flagIds.push(id);
    } else {
      out.push({ ...s, flagIds: s.flagIds ? [...s.flagIds] : undefined });
    }
  }
  for (const s of out) {
    s.text = source.slice(s.start, s.end);
    if (!s.flagIds) delete s.flagIds;
  }
  return out;
}

export const shift = (spans, offset) => spans.map((s) => ({ ...s, start: s.start + offset, end: s.end + offset }));

/** Escape a literal for use in RegExp. */
export const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Build a global, case-insensitive regex from keyword strings.
 * Latin keywords get word boundaries; Devanagari ones match as substrings
 * (\b doesn't work for Indic scripts). Keywords may contain regex syntax if prefixed with "re:".
 */
export function keywordRegex(keywords) {
  const parts = keywords.map((k) => {
    const body = k.startsWith('re:') ? k.slice(3) : esc(k).replace(/\s+/g, '\\s+');
    return /^[\x00-\x7F]*$/.test(k.replace(/^re:/, '')) ? `(?<![\\p{L}\\p{N}])(?:${body})(?![\\p{L}\\p{N}])` : `(?:${body})`;
  });
  return new RegExp(parts.join('|'), 'giu');
}
