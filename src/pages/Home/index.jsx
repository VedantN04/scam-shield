import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Ban, BookOpen, ClipboardList, Languages, Megaphone, MessageSquareWarning, Phone, QrCode, Search,
  ShieldCheck, TrendingUp, AtSign,
} from 'lucide-react'
import { useBlocked, useLang, useReports } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { RiskBadge } from '../../layout/ui.jsx'
import PhoneMockup from './PhoneMockup.jsx'
import { EXAMPLES, SCAM_NAMES, homeStats, trendingAlerts } from './homeData.js'

const L = (o, lang) => o[lang] ?? o.en

const FEATURES = [
  {
    to: '/check', icon: MessageSquareWarning,
    title: { en: 'Message & link checker', hi: 'मैसेज और लिंक चेकर', mr: 'मेसेज आणि लिंक तपासणी' },
    desc: {
      en: 'Spots urgency, threats, OTP requests and lookalike links in any SMS or WhatsApp message.',
      hi: 'किसी भी SMS या WhatsApp मैसेज में जल्दबाज़ी, धमकी, OTP माँग और नकली लिंक पकड़ता है।',
      mr: 'कोणत्याही SMS किंवा WhatsApp मेसेजमधील घाई, धमकी, OTP मागणी आणि बनावट लिंक ओळखते.',
    },
  },
  {
    to: '/check', icon: Languages,
    title: { en: 'Multilingual detection', hi: 'बहुभाषी पहचान', mr: 'बहुभाषिक ओळख' },
    desc: {
      en: 'Understands English, Hindi, Marathi and Hinglish — the way scammers actually write.',
      hi: 'अंग्रेज़ी, हिंदी, मराठी और हिंग्लिश समझता है — जैसे ठग असल में लिखते हैं।',
      mr: 'इंग्रजी, हिंदी, मराठी आणि हिंग्लिश समजते — जसे फसवणूक करणारे लिहितात.',
    },
  },
  {
    to: '/check', icon: QrCode,
    title: { en: 'QR & UPI payment safety', hi: 'QR और UPI पेमेंट सुरक्षा', mr: 'QR आणि UPI पेमेंट सुरक्षा' },
    desc: {
      en: 'Scan a QR or paste a UPI ID to catch fake refunds and “collect” requests before you pay.',
      hi: 'पेमेंट से पहले QR स्कैन करें या UPI ID पेस्ट करें और नकली रिफंड पकड़ें।',
      mr: 'पैसे देण्यापूर्वी QR स्कॅन करा किंवा UPI ID पेस्ट करा आणि बनावट रिफंड ओळखा.',
    },
  },
  {
    to: '/alerts', icon: Ban,
    title: { en: 'Scam number blocking', hi: 'स्कैम नंबर ब्लॉक करें', mr: 'फसवे नंबर ब्लॉक करा' },
    desc: {
      en: 'Keep a blocklist of scam numbers and get step-by-step help to block them on your phone.',
      hi: 'स्कैम नंबरों की ब्लॉकलिस्ट रखें और फ़ोन पर ब्लॉक करने के आसान स्टेप्स पाएँ।',
      mr: 'फसव्या नंबरांची ब्लॉकलिस्ट ठेवा आणि फोनवर ब्लॉक करण्याच्या सोप्या पायऱ्या मिळवा.',
    },
  },
  {
    to: '/report', icon: ClipboardList,
    title: { en: 'Report & track', hi: 'रिपोर्ट और ट्रैक करें', mr: 'तक्रार आणि मागोवा' },
    desc: {
      en: 'Report a scam in a minute, get a tracking ID and follow reviewer updates.',
      hi: 'एक मिनट में स्कैम रिपोर्ट करें, ट्रैकिंग ID पाएँ और अपडेट देखें।',
      mr: 'एका मिनिटात तक्रार करा, ट्रॅकिंग ID मिळवा आणि अपडेट पहा.',
    },
  },
  {
    to: '/learn', icon: BookOpen,
    title: { en: 'Learn & quiz', hi: 'सीखें और क्विज़', mr: 'शिका आणि क्विझ' },
    desc: {
      en: 'Short lessons on KYC, digital arrest, job and refund scams, with quick quizzes.',
      hi: 'KYC, डिजिटल अरेस्ट, जॉब और रिफंड स्कैम पर छोटे पाठ और क्विज़।',
      mr: 'KYC, डिजिटल अरेस्ट, नोकरी आणि रिफंड फसवणुकीवर छोटे धडे आणि क्विझ.',
    },
  },
]

const STEPS = [
  {
    icon: Search,
    title: { en: 'Check', hi: 'जाँचें', mr: 'तपासा' },
    desc: {
      en: 'Paste the message, link, UPI ID or number. Get a risk score and the exact red flags.',
      hi: 'मैसेज, लिंक, UPI ID या नंबर पेस्ट करें। रिस्क स्कोर और खतरे के संकेत देखें।',
      mr: 'मेसेज, लिंक, UPI ID किंवा नंबर पेस्ट करा. धोका स्कोर आणि नेमकी चिन्हे पहा.',
    },
  },
  {
    icon: ClipboardList,
    title: { en: 'Report', hi: 'रिपोर्ट करें', mr: 'तक्रार करा' },
    desc: {
      en: 'Report it in one tap. Reviewers verify it and you can track the status.',
      hi: 'एक टैप में रिपोर्ट करें। समीक्षक जाँच करते हैं और आप स्टेटस देख सकते हैं।',
      mr: 'एका टॅपमध्ये तक्रार करा. परीक्षक तपासतात आणि तुम्ही स्थिती पाहू शकता.',
    },
  },
  {
    icon: Megaphone,
    title: { en: 'Warn others', hi: 'दूसरों को सावधान करें', mr: 'इतरांना सावध करा' },
    desc: {
      en: 'Block the number and share a warning on WhatsApp so family and friends stay safe.',
      hi: 'नंबर ब्लॉक करें और WhatsApp पर चेतावनी भेजें ताकि परिवार सुरक्षित रहे।',
      mr: 'नंबर ब्लॉक करा आणि WhatsApp वर इशारा पाठवा म्हणजे कुटुंब सुरक्षित राहील.',
    },
  },
]

function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="mb-1.5 text-xs font-bold tracking-[0.18em] text-accent uppercase">{eyebrow}</p>}
        <h2 className="text-2xl font-bold text-fg sm:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}

function Hero({ lang }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')

  const submit = (e) => {
    e?.preventDefault()
    const input = text.trim()
    if (!input) {
      e?.currentTarget?.querySelector?.('textarea')?.focus()
      return
    }
    navigate('/check', { state: { input } })
  }

  return (
    <section className="relative">
      {/* Glow behind the hero, bleeding past the content width */}
      <div className="glow-hero pointer-events-none absolute -inset-x-40 -top-24 -bottom-16 -z-10" aria-hidden="true" />

      <div className="grid items-center gap-12 py-4 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:py-10">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            <ShieldCheck className="h-3.5 w-3.5" /> English · हिंदी · मराठी · Hinglish
          </span>
          <h1 className="mt-5 text-4xl leading-[1.08] font-bold tracking-tight text-fg sm:text-5xl lg:text-[3.6rem]">
            {t('heroTitle', lang)}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{t('heroSub', lang)}</p>

          <form
            onSubmit={submit}
            className="mt-7 rounded-2xl border border-border-strong bg-surface/90 p-2 shadow-card transition focus-within:border-accent/60 focus-within:shadow-glow"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <label className="flex flex-1 items-start gap-3 px-3 pt-3 sm:pb-3">
                <Search className="mt-0.5 h-5 w-5 shrink-0 text-faint" />
                <span className="sr-only">{t('inputPlaceholder', lang)}</span>
                <textarea
                  rows={2}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) submit(e)
                  }}
                  placeholder={t('inputPlaceholder', lang)}
                  className="w-full resize-none bg-transparent text-base text-fg outline-none placeholder:text-faint sm:text-lg"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-base font-bold text-bg transition hover:bg-accent-strong"
              >
                {t('check', lang)} <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-faint">{t('tryExample', lang)}</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => setText(ex.text)}
                className="rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium text-muted transition hover:border-accent/50 hover:text-accent"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:pl-6">
          <PhoneMockup />
        </div>
      </div>
    </section>
  )
}

function StatsStrip({ lang }) {
  const stats = homeStats(useReports(), useBlocked())
  const items = [
    { value: stats.reports, label: t('statReports', lang), tone: 'text-danger' },
    { value: stats.blocked, label: t('statBlocked', lang), tone: 'text-warning' },
    { value: stats.types, label: t('statTypes', lang), tone: 'text-accent' },
    { value: stats.languages, label: t('statLangs', lang), tone: 'text-safe' },
  ]
  return (
    <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface/80 lg:grid-cols-4">
      {items.map((s, i) => (
        <div
          key={s.label}
          className={`px-5 py-5 sm:px-6 ${i % 2 === 1 ? 'border-l border-border' : ''} ${i >= 2 ? 'border-t border-border lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
        >
          <p className={`text-3xl font-bold tabular-nums sm:text-4xl ${s.tone}`}>{s.value}</p>
          <p className="mt-0.5 text-sm text-muted">{s.label}</p>
        </div>
      ))}
    </section>
  )
}

function Features({ lang }) {
  return (
    <section>
      <SectionTitle eyebrow="Features" title={t('featuresTitle', lang)} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ to, icon: Icon, title, desc }) => (
          <Link
            key={title.en}
            to={to}
            className="group card relative flex flex-col transition hover:-translate-y-0.5 hover:border-accent/40"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/25">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-fg">{L(title, lang)}</h3>
            <p className="mt-1 flex-1 text-[15px] leading-relaxed text-muted">{L(desc, lang)}</p>
            <ArrowRight className="mt-4 h-4 w-4 text-faint transition group-hover:translate-x-1 group-hover:text-accent" />
          </Link>
        ))}
      </div>
    </section>
  )
}

function Trending({ lang }) {
  const items = trendingAlerts(useReports())
  return (
    <section>
      <SectionTitle
        eyebrow="Live"
        title={t('trendingTitle', lang)}
        action={
          <Link to="/alerts" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-strong">
            {t('viewAll', lang)} <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((a, i) => (
          <Link key={a.value} to="/alerts" className="card group flex flex-col transition hover:border-danger/40">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger/10 text-danger ring-1 ring-danger/25">
                {a.kind === 'phone' ? <Phone className="h-5 w-5" /> : <AtSign className="h-5 w-5" />}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-faint">
                <TrendingUp className="h-3.5 w-3.5" /> #{i + 1}
              </span>
            </div>
            <p className="mt-4 font-mono text-[15px] font-semibold break-all text-fg">{a.value}</p>
            <p className="mt-0.5 text-sm text-muted">{SCAM_NAMES[a.scamType] || 'Reported scam'}</p>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <RiskBadge risk={a.count >= 4 ? 'high' : 'medium'}>
                {a.count} {t('reports', lang)}
              </RiskBadge>
              <span className="text-xs font-medium text-faint">{a.kind === 'phone' ? 'Phone' : 'UPI ID'}</span>
            </div>
          </Link>
        ))}
        {items.length === 0 && <p className="text-muted">No reports yet.</p>}
      </div>
    </section>
  )
}

function HowItWorks({ lang }) {
  return (
    <section>
      <SectionTitle eyebrow="3 steps" title={t('howTitle', lang)} />
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, desc }, i) => (
          <li key={title.en} className="card relative overflow-hidden">
            <span className="pointer-events-none absolute -top-4 right-3 text-[5.5rem] leading-none font-bold text-white/[0.04]" aria-hidden="true">
              {i + 1}
            </span>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-bg">{i + 1}</span>
              <Icon className="h-5 w-5 text-accent" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-fg">{L(title, lang)}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-muted">{L(desc, lang)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Home() {
  const [lang] = useLang()
  return (
    <div className="space-y-16 sm:space-y-20">
      <Hero lang={lang} />
      <StatsStrip lang={lang} />
      <Features lang={lang} />
      <Trending lang={lang} />
      <HowItWorks lang={lang} />
    </div>
  )
}
