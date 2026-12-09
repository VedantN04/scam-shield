import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  Ban,
  BookOpen,
  ClipboardList,
  Database,
  Languages,
  MessageSquareWarning,
  Phone,
  QrCode,
  Search,
} from 'lucide-react'
import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { PageHeader } from '../../layout/ui.jsx'
import { HINDI_EXAMPLE, checkHref } from '../Check/links.js'

const KYC_EXAMPLE =
  'Dear customer, your SBI account will be BLOCKED today due to pending KYC. Update immediately at http://sbi-kyc-update.xyz/verify or share the OTP sent to your mobile.'

// Figures below are the real counts in src/checker + src/data (rules = WEIGHTS in flags.js).
const FEATURES = [
  {
    icon: MessageSquareWarning,
    name: 'Message & link checker',
    what: 'Spots urgency, threats, OTP / PIN requests and fake links in any SMS or WhatsApp message.',
    how: [
      'Weighted rule engine: 27 rules, each adds fixed points (OTP request +30, “enter PIN to receive money” +35, threat +20…). Score = sum, capped at 100; low < 30, suspicious 30–60, high > 60.',
      'Links are parsed with the browser URL API: http instead of https, raw IP hosts, the “@” trick, xn-- punycode, 30 risky domain endings and 20 link shorteners.',
      'Levenshtein distance (1–2 edits) against 17 official domains of 16 Indian banks, wallets and boards catches look-alikes like sbl-netbanking.top and icicbank.com.',
    ],
    to: checkHref('message', KYC_EXAMPLE),
  },
  {
    icon: Languages,
    name: 'Multilingual detection',
    what: 'Reads scams the way they are really written: English, Hinglish, हिंदी and मराठी.',
    how: [
      '240 scam phrases (4 languages × 5 scam types × 4 tactics), fuzzy-matched: ≥ 60% of a phrase’s key words inside a short window, so reworded messages still match.',
      '256 backup keywords including Devanagari, negation-aware: “do not share your OTP” from a real bank does not trigger.',
      'Every flag is explained in English, Hindi or Marathi; the scam type comes from a per-type keyword + phrase score.',
    ],
    to: checkHref('message', HINDI_EXAMPLE),
  },
  {
    icon: QrCode,
    name: 'QR & UPI safety',
    what: 'Decodes a QR photo and shows who you would really be paying, before you pay.',
    how: [
      'The QR is decoded on your device (canvas pixels → jsQR); the image never leaves the browser.',
      'UPI deep-link parsing of upi://pay?pa=&pn=&am=&tn=: payee name vs UPI ID mismatch (says “SBI Refund”, pays a personal @ybl handle), pre-filled amount, refund / KYC / prize notes, random-digit IDs.',
      'If the QR holds a web link instead, the link rules run on it.',
    ],
    to: checkHref('qr'),
  },
  {
    icon: Phone,
    name: 'Scam number check & block',
    what: 'Checks a number against community reports, then blocks it in one tap.',
    how: [
      'Any format is normalised to +91…; flags foreign codes common in scam calls (+92, +855, +63, +234, +84), 140-series telemarketers and invalid Indian numbers.',
      'Counts matching reports; the scam type is the most common type among them.',
      '“Block this number” hands off to Alerts; the blocklist is saved locally and fed back into every future check.',
    ],
    to: checkHref('phone'),
  },
  {
    icon: ClipboardList,
    name: 'Report & track',
    what: 'File a report from any check, get a tracking ID and follow the reviewer’s progress.',
    how: [
      'Jaccard similarity on word sets (> 0.3), plus exact matches on UPI ID, phone and link host, links each new check to the 3 closest community reports.',
      'Reports are stored in localStorage through store.js; every write fires a change event, so Check, Alerts, My Reports and Admin update live.',
      'Reviewer view moves reports Submitted → Under review → Action taken → Closed, with priority from amount lost and scam type.',
    ],
    to: '/report',
  },
  {
    icon: BookOpen,
    name: 'Learn & quiz',
    what: 'Five short lessons with quizzes on the scams Indians see most.',
    how: [
      '5 modules × 4 questions: KYC, electricity bills, digital arrest, fake jobs / tasks and UPI refunds.',
      'Quiz attempts are saved locally; /learn shows completion and best scores.',
      'Lessons use the same scam-type ids as the checker and reports, so what you learn matches what the checker flags.',
    ],
    to: '/learn',
  },
]

const FLOW = [
  { icon: Search, title: 'Check', sub: 'Paste a message, scan a QR, check a number' },
  { icon: ClipboardList, title: 'Report', sub: 'Save it with a tracking ID' },
]
const FLOW_SPLIT = [
  { icon: Ban, title: 'Alerts', sub: 'Block the number, warn others' },
  { icon: BookOpen, title: 'Learn', sub: 'Spot the trick next time' },
]

function FlowNode({ icon: Icon, title, sub, accent }) {
  return (
    <div className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border bg-surface px-4 py-3 ${accent ? 'border-accent/50 shadow-glow' : 'border-border'}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent ring-1 ring-accent/30">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-fg">{title}</span>
        <span className="block text-sm leading-snug text-muted">{sub}</span>
      </span>
    </div>
  )
}

const Arrow = () => (
  <span className="flex shrink-0 items-center justify-center text-faint" aria-hidden="true">
    <ArrowRight className="hidden h-5 w-5 md:block" />
    <ArrowDown className="h-5 w-5 md:hidden" />
  </span>
)

function FlowDiagram() {
  return (
    <section aria-label="How the parts connect" className="card space-y-4">
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        {FLOW.map((n, i) => (
          <Fragment key={n.title}>
            <FlowNode {...n} accent={i === 0} />
            <Arrow />
          </Fragment>
        ))}
        <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-[1.15]">
          {FLOW_SPLIT.map((n) => (
            <FlowNode key={n.title} {...n} />
          ))}
        </div>
      </div>
      <p className="flex items-center gap-2 rounded-lg border border-dashed border-border-strong px-3 py-2 text-sm text-muted">
        <Database className="h-4 w-4 shrink-0 text-accent" />
        All steps share one local store (<code className="font-mono text-xs text-fg">store.js</code> → localStorage): reports, blocklist and quiz attempts.
        Nothing is sent to a server.
      </p>
    </section>
  )
}

export default function HowItWorks() {
  const [lang] = useLang()
  return (
    <div className="space-y-8">
      <PageHeader
        title={t('howItWorks', lang)}
        subtitle="Six features, one rule-based engine that runs entirely in your browser. Here is exactly what each part does and how it is built."
      />

      <FlowDiagram />

      <ol className="grid gap-4 md:grid-cols-2">
        {FEATURES.map(({ icon: Icon, name, what, how, to }, i) => (
          <li key={name} className="card flex flex-col">
            <div className="flex items-start gap-3">
              <span className="type-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-xl text-accent ring-1 ring-accent/30">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 text-xl font-semibold text-fg">
                  <Icon className="h-5 w-5 shrink-0 text-accent" /> {name}
                </h2>
                <p className="mt-1 text-muted">{what}</p>
              </div>
            </div>
            <ul className="mt-4 flex-1 space-y-2 border-t border-border pt-4 text-sm leading-relaxed text-navy-700">
              {how.map((h) => (
                <li key={h} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <Link
              to={to}
              className="mt-5 inline-flex items-center justify-center gap-2 self-start rounded-full bg-accent px-5 py-2 font-semibold text-bg transition hover:bg-accent-strong"
            >
              Try it <ArrowRight className="h-4 w-4" />
            </Link>
          </li>
        ))}
      </ol>

      <Link
        to="/defence"
        className="card flex flex-wrap items-center justify-between gap-3 transition hover:border-accent/60"
      >
        <span>
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-accent">Phase 2 · Digital Defence Protocol</span>
          <span className="block text-xl font-semibold text-fg">J.A.R.V.I.S. vs U.L.T.R.O.N.: human review of automated results</span>
          <span className="block text-sm text-muted">Flagged items wait with U.L.T.R.O.N. until a reviewer clears or neutralises them. The automated score is kept next to every decision, with agreement %, false positives and false negatives.</span>
        </span>
        <ArrowRight className="h-5 w-5 shrink-0 text-accent" />
      </Link>

      <p className="rounded-2xl border border-border bg-surface/70 px-5 py-4 text-center text-muted">
        <strong className="text-fg">No AI, no external APIs, every result is explainable.</strong> The checker can’t guarantee anything is safe.
      </p>
    </div>
  )
}
