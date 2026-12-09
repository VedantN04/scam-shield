# src/checker — scam rule engine

Pure JS (no React, no DOM, no network). Owner: Vedant.

## Usage

```js
import { analyze, segmentText, decodeQr } from './checker/index.js'; // real engine
// import { analyze, segmentText } from './checker/mock.js';         // fake results, same API
import { getReports, getBlocked } from './store.js';

const result = await analyze(input, { reports: getReports(), blocked: getBlocked(), lang: 'hi' });
```

| Option    | Default                          | Notes                                                              |
|-----------|----------------------------------|--------------------------------------------------------------------|
| `type`    | auto (`detectType`)              | `'text' \| 'url' \| 'upi' \| 'phone'`                               |
| `lang`    | `'en'`                           | `'en' \| 'hi' \| 'mr'`, unknown → English                           |
| `reports` | `src/data/seedReports.json`      | shared Report objects. **`[]` = no reports**; only *omitting* it uses seed data |
| `blocked` | `[]`                             | strings or `{ phone }` objects, any phone format (`blocklist` also accepted) |

Other exports: `analyzeSync` (same, synchronous), `checkInput` / `checkInputSync` (aliases), `detectType`, `segmentText`, `decodeQr`.

### Result

```js
{
  type: 'text' | 'url' | 'upi' | 'phone',
  input, score /* 0-100 */, risk /* low <30, medium 30-60, high >60 */, scamType /* 'kyc' | 'electricity' | 'digital_arrest' | 'job_task' | 'upi_refund' | 'phishing' | null */,
  flags: [{ id, label, explanation, severity, weight, matches: [{ start, end, text }], detail? }], // sorted by weight
  highlights: [{ start, end, text, flagIds }],   // non-overlapping, sorted
  similarReports: [{ id, similarity, matchedOn: 'text'|'upiId'|'phone'|'domain', scamType, messageText, reportedAt }], // top 3
  parsed: { ... }  // type-specific: url → hostname/tld/closestBrand; upi → pa/pn/am/tn/reportCount; phone → normalized/kind/reportCount
}
```

Full JSDoc typedefs are at the top of `mock.js`.

### Highlighting text

```jsx
{segmentText(result.input, result.highlights).map((s, i) =>
  s.flagIds ? <mark key={i} title={s.flagIds.join(', ')}>{s.text}</mark> : <span key={i}>{s.text}</span>
)}
```
The pieces always join back to the exact input (safe with Hindi/Marathi).

### QR

```js
const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0);
const text = decodeQr(ctx.getImageData(0, 0, canvas.width, canvas.height)); // null if no QR
if (text) result = await analyze(text, opts); // upi:// → UPI rules, http(s) → URL rules
```
Sample QR codes are in `public/sample-qr/` (`manifest.json` lists the payloads).

## Files

| File          | What                                                                 |
|---------------|----------------------------------------------------------------------|
| `index.js`    | `analyze()` — picks the rule set, adds similar reports, scores       |
| `text.js`     | urgency / threat / OTP / reward / PIN-to-receive, links in text, fuzzy phrase matching, scam type |
| `url.js`      | http, IP host, `@` trick, xn--, TLDs, shorteners, brand impersonation, Levenshtein lookalikes |
| `upi.js`      | `upi://pay` parsing, name-vs-VPA mismatch, reported VPA, random digits, prefilled amount, bait notes |
| `phone.js`    | +91 normalisation, reports count, block list, foreign scam codes, 140-series, invalid format |
| `reports.js`  | Jaccard + exact (upiId / phone / hostname) similar-report matching   |
| `flags.js`    | **weights** (tune here) + localized labels (ruleText.js, then EXTRA_TEXT) |
| `keywords.js` | keyword backups for en / hinglish / hi / mr                          |
| `segments.js` | `segmentText()` for rendering highlights                             |
| `qr.js`       | `decodeQr()` via jsQR                                                |
| `mock.js`     | fake results with the same API                                       |

Data it reads: `src/data/phrases.js`, `ruleText.js`, `brands.js`, `seedReports.json` (Akshita).

## Merge checklist

1. Copy `src/checker/`, `src/data/`, `public/sample-qr/` into the repo.
2. `npm i jsqr` (runtime, used by `qr.js`). Tests need `npm i -D vitest qrcode`.
3. `reports.js` imports JSON with `with { type: 'json' }` — works in Vite/Vercel. If a bundler complains, drop the `with {...}` part.
4. Swap UI imports from `./checker/mock.js` → `./checker/index.js`.
5. Call sites pass `{ reports: getReports(), blocked: getBlocked() }`. If `getReports()` doesn't already include the seed reports, the demo matches (e.g. `+91-00000-10001`, `refund.demo01@demo.invalid`) won't fire — seed the store from `seedReports.json`.
6. `npx vitest run src/checker` should pass.

## Known limits

- Phrase/keyword matching gives clues, not proof; labels say so.
- No full Public Suffix List — a handful of two-level suffixes (`co.in`, `gov.in`, …) are handled in `url.js`.
- Levenshtein ≤2 only for brand keywords of 6+ letters (≤1 for shorter) to avoid false hits like `party` vs `paytm`.
- `@` is flagged only before the host (`http://sbi.co.in@evil.top`); `@` in a path is harmless.
