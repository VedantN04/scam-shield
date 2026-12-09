/**
 * Split text into plain / highlighted pieces for rendering.
 *
 *   segmentText('share OTP now', [{ start: 6, end: 9, flagIds: ['otp_request'] }])
 *   -> [{ text: 'share ' }, { text: 'OTP', flagIds: ['otp_request'] }, { text: ' now' }]
 *
 * Joining every piece's text gives back the original input exactly.
 * Tolerates unsorted, overlapping or out-of-range highlights (they are clamped and merged).
 *
 * @param {string} input
 * @param {{ start: number, end: number, flagIds?: string[] }[]} highlights  result.highlights
 * @returns {{ text: string, flagIds?: string[] }[]}
 */
export function segmentText(input, highlights = []) {
  const text = input ?? '';
  const spans = highlights
    .map((h) => ({ start: Math.max(0, h.start), end: Math.min(text.length, h.end), flagIds: h.flagIds || [] }))
    .filter((h) => h.end > h.start)
    .sort((a, b) => a.start - b.start);

  const out = [];
  let pos = 0;
  for (const h of spans) {
    const start = Math.max(h.start, pos);
    if (start >= h.end) {
      // fully inside the previous highlight: merge its flag ids
      const last = out[out.length - 1];
      if (last?.flagIds) for (const id of h.flagIds) if (!last.flagIds.includes(id)) last.flagIds.push(id);
      continue;
    }
    if (start > pos) out.push({ text: text.slice(pos, start) });
    out.push({ text: text.slice(start, h.end), flagIds: [...h.flagIds] });
    pos = h.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}
