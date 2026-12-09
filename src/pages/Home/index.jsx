import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, ClipboardList, Languages, Megaphone, MessageSquareWarning, Phone, QrCode, Search } from 'lucide-react'
import { getBlocked, getReports } from '../../store.js'
import { useBlocked, useLang, useReports } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import LivePreview from './LivePreview.jsx'
import { EXAMPLES, SCAM_PHRASES, SPECIMEN, homeStats, trendingAlerts } from './homeData.js'
import { HINDI_EXAMPLE, checkHref } from '../Check/links.js'

const L = (o, lang) => o[lang] ?? o.en

const BEFORE = [
  {
    to: checkHref('message'), icon: MessageSquareWarning,
    title: { en: 'Message & link checker', hi: 'मैसेज और लिंक जाँच', mr: 'मेसेज आणि लिंक तपासणी' },
    desc: {
      en: 'Finds fake deadlines, threats, OTP requests and lookalike bank links.',
      hi: 'नकली डेडलाइन, धमकी, OTP की माँग और बैंक जैसे दिखने वाले नकली लिंक पकड़ता है।',
      mr: 'खोटी मुदत, धमकी, OTP ची मागणी आणि बँकेसारख्या दिसणाऱ्या बनावट लिंक ओळखते.',
    },
  },
  {
    to: checkHref('qr'), icon: QrCode,
    title: { en: 'QR & UPI safety', hi: 'QR और UPI सुरक्षा', mr: 'QR आणि UPI सुरक्षा' },
    desc: {
      en: 'Shows who you are really paying, and warns about “refunds” that take money.',
      hi: 'दिखाता है कि आप असल में किसे पैसे भेज रहे हैं, और पैसे लेने वाले “रिफंड” से सावधान करता है।',
      mr: 'तुम्ही खरे पैसे कोणाला पाठवत आहात ते दाखवते, आणि पैसे घेणाऱ्या “रिफंड” बद्दल सावध करते.',
    },
  },
  {
    to: checkHref('message', HINDI_EXAMPLE), icon: Languages,
    title: { en: 'Multilingual detection', hi: 'बहुभाषी पहचान', mr: 'बहुभाषिक ओळख' },
    desc: {
      en: 'Scam messages are rarely in clean English. The checker understands how they are actually written.',
      hi: 'स्कैम मैसेज शायद ही साफ़ अंग्रेज़ी में होते हैं। चेकर समझता है कि वे असल में कैसे लिखे जाते हैं।',
      mr: 'फसवे मेसेज क्वचितच शुद्ध इंग्रजीत असतात. ते प्रत्यक्षात कसे लिहिले जातात ते तपासणी समजते.',
    },
  },
]

const AFTER = [
  {
    to: checkHref('phone'), icon: Phone,
    title: { en: 'Scam number check & block', hi: 'स्कैम नंबर जाँचें और ब्लॉक करें', mr: 'फसवा नंबर तपासा आणि ब्लॉक करा' },
    desc: {
      en: 'See how many people reported a number, then add it to your blocklist and block it on your phone.',
      hi: 'देखें कि कितने लोगों ने नंबर की रिपोर्ट की, फिर उसे ब्लॉकलिस्ट में जोड़ें और फ़ोन पर ब्लॉक करें।',
      mr: 'किती लोकांनी नंबरची तक्रार केली ते पहा, मग तो ब्लॉकलिस्टमध्ये जोडा आणि फोनवर ब्लॉक करा.',
    },
  },
  {
    to: '/report', icon: ClipboardList,
    title: { en: 'Report & track', hi: 'रिपोर्ट और ट्रैक करें', mr: 'तक्रार आणि मागोवा' },
    desc: {
      en: 'Get a tracking ID and see when a reviewer acts on your report.',
      hi: 'ट्रैकिंग ID पाएँ और देखें कि समीक्षक कब आपकी रिपोर्ट पर कार्रवाई करते हैं।',
      mr: 'ट्रॅकिंग ID मिळवा आणि परीक्षक तुमच्या तक्रारीवर कधी कारवाई करतात ते पहा.',
    },
  },
  {
    to: '/learn', icon: BookOpen,
    title: { en: 'Learn & quiz', hi: 'सीखें और क्विज़', mr: 'शिका आणि क्विझ' },
    desc: {
      en: 'Five short lessons with quizzes: KYC, electricity bills, digital arrest, job tasks and refunds.',
      hi: 'क्विज़ के साथ पाँच छोटे पाठ: KYC, बिजली बिल, डिजिटल अरेस्ट, जॉब टास्क और रिफंड।',
      mr: 'क्विझसह पाच छोटे धडे: KYC, वीज बिल, डिजिटल अरेस्ट, नोकरी टास्क आणि रिफंड.',
    },
  },
]

const STEPS = [
  {
    icon: Search,
    title: { en: 'Check it', hi: 'जाँचें', mr: 'तपासा' },
    desc: {
      en: 'Paste what you received. Every suspicious part is marked, with the reason.',
      hi: 'जो मिला है उसे पेस्ट करें। हर संदिग्ध हिस्सा कारण के साथ चिह्नित होता है।',
      mr: 'जे मिळाले ते पेस्ट करा. प्रत्येक संशयास्पद भाग कारणासह चिन्हांकित होतो.',
    },
  },
  {
    icon: ClipboardList,
    title: { en: 'Report it', hi: 'रिपोर्ट करें', mr: 'तक्रार करा' },
    desc: {
      en: 'One report helps a reviewer connect it to the same number or UPI ID used on others.',
      hi: 'एक रिपोर्ट से समीक्षक इसे दूसरों पर इस्तेमाल हुए उसी नंबर या UPI ID से जोड़ पाते हैं।',
      mr: 'एका तक्रारीमुळे परीक्षक ती इतरांवर वापरलेल्या त्याच नंबर किंवा UPI ID शी जोडू शकतात.',
    },
  },
  {
    icon: Megaphone,
    title: { en: 'Warn your people', hi: 'अपनों को सावधान करें', mr: 'आपल्या लोकांना सावध करा' },
    desc: {
      en: 'Send a ready-made warning to family WhatsApp groups before the same message reaches them.',
      hi: 'वही मैसेज पहुँचने से पहले परिवार के WhatsApp ग्रुप में तैयार चेतावनी भेजें।',
      mr: 'तोच मेसेज पोहोचण्यापूर्वी कुटुंबाच्या WhatsApp ग्रुपवर तयार इशारा पाठवा.',
    },
  },
]

const B = ({ children }) => <strong className="font-semibold text-fg tabular-nums">{children}</strong>

/** One plain sentence instead of a big-number strip. */
function Ledger({ lang }) {
  const s = homeStats(useReports(), useBlocked())
  const text = {
    en: <>The community has reported <B>{s.reports}</B> scams across <B>{s.types}</B> scam types. You've blocked <B>{s.blocked}</B> numbers on this phone. Works in English, हिंदी, मराठी and Hinglish.</>,
    hi: <>समुदाय ने <B>{s.types}</B> प्रकार के <B>{s.reports}</B> स्कैम रिपोर्ट किए हैं। आपने इस फ़ोन पर <B>{s.blocked}</B> नंबर ब्लॉक किए हैं। English, हिंदी, मराठी और Hinglish में काम करता है।</>,
    mr: <>समुदायाने <B>{s.types}</B> प्रकारच्या <B>{s.reports}</B> फसवणुकी नोंदवल्या आहेत. तुम्ही या फोनवर <B>{s.blocked}</B> नंबर ब्लॉक केले आहेत. English, हिंदी, मराठी आणि Hinglish मध्ये चालते.</>,
  }
  return <p className="max-w-3xl border-l-2 border-accent/60 pl-4 text-[17px] leading-relaxed text-muted">{L(text, lang)}</p>
}

function Hero({ lang }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [sender, setSender] = useState(null)
  const typed = useDeferredValue(text.trim())
  const isExample = !typed
  const shown = typed || SPECIMEN.text

  // Load the checker after first paint so the page itself stays light.
  const [engine, setEngine] = useState(null)
  useEffect(() => {
    let alive = true
    import('../../checker/index.js').then((m) => alive && setEngine(() => m.analyzeSync))
    return () => { alive = false }
  }, [])

  const result = useMemo(
    () => engine && engine(shown, { lang, reports: getReports(), blocked: getBlocked() }),
    [engine, shown, lang],
  )

  const submit = (e) => {
    e.preventDefault()
    const input = text.trim()
    if (!input) {
      e.currentTarget.querySelector('textarea')?.focus()
      return
    }
    navigate('/check', { state: { input } })
  }

  return (
    <section className="relative">
      <div className="glow-hero pointer-events-none absolute -inset-x-40 -top-28 -bottom-10 -z-10" aria-hidden="true" />

      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16 lg:pt-6">
        <div className="lg:pt-8">
          <h1 className={`type-display max-w-[13ch] text-[3.1rem] text-fg ${lang === 'en' ? 'leading-[0.95]' : 'leading-[1.08]'} sm:text-[4.4rem] lg:text-[5.4rem]`}>
            {t('heroTitle', lang)}
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted sm:text-xl">{t('heroLead', lang)}</p>

          <form onSubmit={submit} className="relative mt-9 max-w-2xl">
            {/* gradient hairline: the only gradient on the form */}
            <div className="bg-scan absolute inset-x-6 -top-px h-px opacity-70" aria-hidden="true" />
            <div className="flex flex-col gap-2 rounded-2xl border border-border-strong bg-surface p-2 transition-colors focus-within:border-accent/70 sm:flex-row sm:items-stretch">
              <label className="flex-1">
                <span className="sr-only">{t('inputPlaceholder', lang)}</span>
                <textarea
                  rows={3}
                  value={text}
                  onChange={(e) => { setText(e.target.value); setSender(null) }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) submit(e)
                  }}
                  placeholder={t('inputPlaceholder', lang)}
                  className="block h-full w-full resize-none rounded-xl bg-transparent px-3.5 py-3 text-[17px] leading-snug text-fg outline-none placeholder:text-faint focus-visible:outline-none"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-accent px-7 py-3.5 text-lg font-bold text-bg transition-colors hover:bg-accent-strong sm:self-stretch"
              >
                {t('check', lang)}
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 text-[15px]">
            <span className="mr-1 text-faint">{t('examplesLabel', lang)}</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => { setText(ex.text); setSender(ex.sender) }}
                aria-pressed={text === ex.text}
                className={`rounded-lg px-2.5 py-1 font-medium underline decoration-dotted underline-offset-4 transition-colors ${
                  text === ex.text ? 'bg-accent/12 text-accent decoration-accent' : 'text-muted decoration-faint hover:text-fg'
                }`}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <LivePreview
          text={shown}
          result={result}
          isExample={isExample}
          sender={isExample ? SPECIMEN.sender : sender || t('unknownSender', lang)}
          lang={lang}
        />
      </div>
    </section>
  )
}

function ActionList({ title, items, lang, tone }) {
  return (
    <div>
      <h2 className="type-display text-[1.9rem] leading-tight text-fg">{title}</h2>
      <ul className="mt-5 divide-y divide-border border-y border-border">
        {items.map(({ to, icon: Icon, title: tt, desc }) => (
          <li key={tt.en}>
            <Link to={to} className="group flex gap-4 py-5 pr-2">
              <Icon className={`mt-1 h-5 w-5 shrink-0 ${tone}`} />
              <span>
                <span className="block text-lg font-semibold text-fg group-hover:underline group-hover:decoration-accent group-hover:underline-offset-4">
                  {L(tt, lang)}
                </span>
                <span className="mt-0.5 block max-w-[52ch] leading-relaxed text-muted">{L(desc, lang)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Trending({ lang }) {
  const items = trendingAlerts(useReports(), 3)
  const max = Math.max(1, ...items.map((i) => i.count))
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="type-display text-[1.9rem] leading-tight text-fg">{t('trendingLead', lang)}</h2>
        <Link to="/alerts" className="font-semibold text-accent underline-offset-4 hover:underline">{t('seeAlerts', lang)}</Link>
      </div>
      <ol className="mt-6 space-y-3">
        {items.map((a) => (
          <li key={a.value}>
            <Link
              to="/alerts"
              className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-surface/70 px-5 py-4 transition-colors hover:border-danger/50 sm:grid-cols-[minmax(0,15rem)_1fr_auto]"
            >
              <span className="min-w-0">
                <span className="block text-lg font-semibold tracking-wide [overflow-wrap:anywhere] text-fg">{a.value}</span>
                <span className="block text-sm text-faint">
                  {a.kind === 'phone' ? 'Phone number' : 'UPI ID'} linked to {SCAM_PHRASES[a.scamType] || 'scams'}
                </span>
              </span>
              <span className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-border sm:col-span-1 sm:row-start-auto" aria-hidden="true">
                <span className="block h-full rounded-full bg-danger/80" style={{ width: `${(a.count / max) * 100}%` }} />
              </span>
              <span className="text-right text-sm text-muted">
                <strong className="type-display text-2xl text-danger">{a.count}</strong> {t('reports', lang)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function HowItWorks({ lang }) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="type-display text-[1.9rem] leading-tight text-fg">{t('howTitle', lang)}</h2>
        <Link to="/how-it-works" className="font-semibold text-accent underline-offset-4 hover:underline">
          {t('howItWorks', lang)} →
        </Link>
      </div>
      <ol className="relative mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
        {STEPS.map(({ icon: Icon, title, desc }, i) => (
          <li key={title.en} className="relative flex gap-4 md:block">
            {i < STEPS.length - 1 && (
              <span className="absolute top-5 left-12 -right-10 hidden h-px bg-border-strong md:block" aria-hidden="true" />
            )}
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-bg text-accent">
              <Icon className="h-[18px] w-[18px]" />
              <span className="sr-only">Step {i + 1}</span>
            </span>
            <div className="md:mt-5">
              <h3 className="text-xl font-semibold text-fg">
                <span className="text-faint tabular-nums">{i + 1}.</span> {L(title, lang)}
              </h3>
              <p className="mt-1 max-w-[38ch] leading-relaxed text-muted">{L(desc, lang)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Home() {
  const [lang] = useLang()
  return (
    <div className="space-y-20 sm:space-y-28">
      <div className="space-y-14">
        <Hero lang={lang} />
        <Ledger lang={lang} />
      </div>
      <section className="grid gap-14 md:grid-cols-2 md:gap-12">
        <ActionList title={t('beforeTitle', lang)} items={BEFORE} lang={lang} tone="text-accent" />
        <ActionList title={t('afterTitle', lang)} items={AFTER} lang={lang} tone="text-danger" />
      </section>
      <Trending lang={lang} />
      <HowItWorks lang={lang} />
    </div>
  )
}
