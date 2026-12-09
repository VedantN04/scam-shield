/** Guess the input type so the UI can use a single input box. */
export function detectType(input) {
  const s = (input || '').trim();
  if (/^upi:\/\//i.test(s) || /^[\w.\-]{2,256}@[a-z][a-z.]{1,63}$/i.test(s)) return 'upi';
  if (/^\+?[\d\s\-()]{8,18}$/.test(s) && s.replace(/\D/g, '').length >= 8) return 'phone';
  if (!/\s/.test(s) && (/^(https?:\/\/|www\.)\S+$/i.test(s) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(s))) return 'url';
  return 'text';
}
