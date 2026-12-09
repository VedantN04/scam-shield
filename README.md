# Scam Shield

Vite + React + Tailwind (v4) + React Router.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build
npm test         # checker engine tests (vitest)
npm run gen-modules  # regenerate src/data/modules.js from Akshita's content script
```

## Layout

| Path | What |
|---|---|
| `src/pages/<Page>/index.jsx` | One folder per route: Home `/`, Check `/check`, Report `/report`, MyReports `/my-reports`, Admin `/admin`, Alerts `/alerts`, Learn `/learn` + `/learn/:moduleId` |
| `src/layout/` | Navbar, role toggle, language picker, shared UI (`Card`, `PageHeader`, `RiskBadge`, `Placeholder`), strings in `i18n.js` (`t(key, lang)`) |
| `src/store.js` | localStorage state: `getRole/setRole`, `getLang/setLang`, `getReports/addReport/updateReport`, `getAttempts/addAttempt`, `getBlocked/blockNumber`. Reports are seeded from `src/data/seedReports.json` on first load. |
| `src/hooks/useStore.js` | `useLang()`, `useRole()` (return `[value, setter]`), plus `useReports()`, `useAttempts()`, `useBlocked()`; pages re-render when values change |
| `src/checker/` | Scam engine: `import { analyze } from './checker/index.js'` → `await analyze(input, { reports: getReports(), blocked: getBlocked(), lang })` |
| `src/data/` | Phrases, brands, rule text, seed reports, learning modules |
| `public/sample-qr/` | Demo QR codes (synthetic, `.invalid` domains) |

Theme tokens (navy palette, `risk-high/medium/low` colours, `shadow-card`, `card` utility) live in `src/index.css`.

## Branches

`anaisha/ui`, `anushka/reports`, `akshita/learn`, `vedant/alerts` — branch off `main`, open PRs back into `main`.
