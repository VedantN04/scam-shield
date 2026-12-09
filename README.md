# Scam Shield

**Check before you click, pay or share.** Scam Shield is a web app that tells you, in plain language, whether an SMS, WhatsApp message, link, UPI QR code or phone number looks like a scam — and *why*. It understands how Indian scam messages are really written (English, Hinglish, हिंदी, मराठी), points at the exact suspicious words, and then helps you act: report it, block the number, warn others, or learn the trick.

Everything runs in the browser. **No AI model, no external APIs, no server** — every verdict is a sum of named rules you can inspect.

> The app is **TrustLens** (front end by Anaisha) running on the Scam Shield engine. Jump in: `/#check`, `/#report`, `/#track`, `/#defence` (J.A.R.V.I.S. vs U.L.T.R.O.N.), `/#assistant`. The earlier React front end is still available at `/react.html`.

---

## The 6 features

| # | Feature | What it does | Try it |
|---|---|---|---|
| 1 | **Message & link checker** | Flags urgency, threats, OTP / PIN requests, fake job offers and dangerous links, highlights the exact words, and explains each flag (with Scam DNA, Link X-ray and a red/green screen verdict). | `/#check` |
| 2 | **Multilingual detection** | Catches the same tricks in English, Hinglish, Hindi and Marathi; every explanation is shown in English, Hindi or Marathi. | `/check` → “हिंदी” example |
| 3 | **QR & UPI safety** | Checks UPI IDs and `upi://pay` links: name vs UPI ID mismatch, IDs posing as support desks, pre-filled amount, “refund” bait. (QR photo upload: `/react.html`.) | `/#check` → UPI ID |
| 4 | **Scam number check** | Paste a phone number into Check: community report count, scam-prone country codes, 140-series and invalid numbers. | `/#check` |
| 5 | **Report & track** | File a report straight from a check (pre-filled), get a reference ID, track it; reviewers triage on the dashboard (demo PIN 2026) and on the J.A.R.V.I.S. vs U.L.T.R.O.N. board. | `/#report`, `/#track`, `/#dashboard`, `/#defence` |
| 6 | **Learn & quiz** | Short lessons, a quiz, a scam radar and a rule-based assistant. | `/#learn`, `/#quiz`, `/#radar`, `/#assistant` |

Every check result shows each rule that fired with its points; untick a rule to see the score recompute (the score is the capped sum of rule weights).

---

## How it's built

### 1. Weighted rule engine (`src/checker/`)
- **27 named rules**, each worth fixed points (`src/checker/flags.js`). Examples: OTP / PIN request **+30**, “enter your UPI PIN to receive money” **+35**, pay-first “advance fee” **+30**, threat **+20**, urgency **+15**.
- **Score = sum of fired rules, capped at 100.** Risk: **low < 30**, **suspicious 30–60**, **high > 60**.
- Each flag carries a label, an explanation, an input-specific detail (e.g. *“sbl” is 1 letter away from “sbi”*) and the character positions it matched, which the UI highlights.
- Negation-aware: a genuine bank SMS saying *“Do not share your OTP”* scores 0.

### 2. Link analysis + Levenshtein look-alikes (`url.js`)
- URLs are parsed with the standard `URL` API and checked for: `http` instead of `https`, raw IP hosts, the `user@host` trick, `xn--` punycode, 30 high-risk domain endings and 20 link shorteners.
- **Brand impersonation:** a bank or wallet name inside a domain that isn’t that brand’s official domain (`paytm-helpdesk.example`).
- **Typosquatting:** **Levenshtein distance** between each domain token and 16 Indian brands / 17 official domains (`src/data/brands.js`) — ≤ 2 edits for long names, ≤ 1 for short ones — catches `sbl-netbanking.top`, `icicbank.com`, `hdfcbnak.com`.

### 3. Four-language phrase matching (`text.js`, `src/data/phrases.js`)
- **240 scam phrases** (4 languages × 5 scam types × 4 tactics) plus **256 keywords**, including Devanagari.
- Phrases are **fuzzy-matched**: a hit needs ≥ 60 % of a phrase’s key words inside a short window, with prefix-tolerant word matching, so reworded messages still match.
- The **scam type** (KYC, electricity, digital arrest, job / task, UPI refund, phishing) comes from a per-type keyword + phrase score, or from the closest community report.

### 4. UPI deep-link parsing (`upi.js`, `qr.js`)
- QR images are decoded **on the device** (canvas pixels → `jsQR`).
- `upi://pay?pa=&pn=&am=&tn=` is parsed field by field: payee name vs UPI ID (a name claiming “SBI Refund” paid to a personal `@ybl` handle), pre-filled amount, refund / KYC / prize notes, long random-digit IDs, and IDs seen in reports.
- If the QR holds a web link instead, the link rules run on it.

### 5. Community reports + Jaccard similarity (`reports.js`)
- Each check is compared with stored reports using **Jaccard similarity on word sets** (threshold 0.3), plus exact matches on UPI ID, phone number (normalised to +91) and link hostname. The top 3 are shown; a close match adds a “matches a reported scam” flag (+25).
- Phone checks count matching reports and take the most common scam type among them; they also flag scam-prone codes (+92, +855, +63, +234, +84), 140-series telemarketers and invalid Indian numbers.

### 6. localStorage data flow (`src/store.js`)
- Reports, the blocklist, quiz attempts, language and role live in **localStorage**. Every write fires a change event, so Check, Alerts, My Reports, Admin and Learn update live.
- The checker is **pure JS** (no React, no DOM): pages pass data in — `analyze(input, { reports: getReports(), blocked: getBlocked(), lang })`.
- 15 synthetic seed reports (`src/data/seedReports.json`) are loaded on first run so the demo has data.

---

## Tech stack

- **Front end:** TrustLens, vanilla HTML/CSS/JS (`index.html` + `public/trustlens/app.js`), Manrope font
- **Backend (in the browser):** the Scam Shield engine and data layer (`src/checker`, `src/lib`, `src/store.js`), wired in by `src/trustlens/main.js` + `bridge.js`
- **Build:** Vite 8; the earlier React 19 + Tailwind 4 front end is kept at `react.html`
- **jsQR** for on-device QR decoding
- **Vitest** (90+ engine tests) and **oxlint**
- Deployed on **Vercel** as a static SPA (`vercel.json` rewrites all routes to `index.html`)

---

## Run it locally

Requires Node 20+.

```bash
git clone https://github.com/VedantN04/scam-shield.git
cd scam-shield
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm test           # checker engine tests (vitest)
npm run build      # production build -> dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

Demo tips: use the example chips on `#check`; the reviewer dashboard and the review board use demo PIN **2026**; press **Reset demo data** in the footer to start clean.

---

## Team

| Member | Role |
|---|---|
| **Vedant** | Rule engine (`src/checker/`), Check page, integration and merging |
| **Anaisha** | UI and front-end |
| **Anushka** | Report, My Reports, Admin and Alerts pages |
| **Akshita** | Multilingual phrase lists, rule explanations, scam lessons and quizzes |

---

## Limits — please read

- **Rule-based, not a guarantee.** Scam Shield looks for known tricks. A new or carefully written scam can score low, and an unusual genuine message can score high. **A low score does not mean something is safe.** If anyone asks for money, an OTP or a PIN, stop and verify through the official app or number.
- **Data stays in your browser.** Reports, blocked numbers and quiz progress are stored only in this browser’s localStorage. They are not shared between devices or users, and clearing site data removes them.
- **Demo data is synthetic.** Seed reports, phone numbers (`+91-00000-…`) and QR codes (`.invalid` domains) are made up; matches against them are not real accusations.
- The brand list and phrase lists are hand-curated and incomplete; there is no full Public Suffix List.
- If you have lost money: call **1930** (National Cyber Crime Helpline) and report at **cybercrime.gov.in**.

---

## For developers

| Path | What |
|---|---|
| `src/checker/` | The engine. Entry: `analyze()` in `index.js`. Rules + weights in `flags.js`, keywords in `keywords.js`. See `src/checker/README.md`. |
| `src/data/` | Phrases, brands, rule text (en/hi/mr), seed reports, learning modules |
| `src/lib/reports.js` | Shared scam types (`SCAM_TYPES`, `getScamName`, `getScamLabel`), statuses, priority, field accessors |
| `src/store.js`, `src/hooks/useStore.js` | localStorage state and the React hooks that subscribe to it |
| `index.html`, `public/trustlens/app.js` | TrustLens front end (Anaisha). Talks to the backend only through `window.TLB` |
| `src/trustlens/main.js`, `bridge.js` | Sets up `window.TLB`: engine → TrustLens flag shape, store reports ⇄ TrustLens reports, review board |
| `react.html`, `src/pages/`, `src/layout/` | Earlier React front end (Check tabs with QR upload, Report, Admin, Alerts, Learn, How it works, Defence) |
| `public/sample-qr/` | Demo QR codes (synthetic payloads, listed in `manifest.json`) |

`npm run gen-modules` regenerates `src/data/modules.js` from Akshita's lesson content script.
