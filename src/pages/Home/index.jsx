import { Link } from 'react-router-dom'
import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card } from '../../layout/ui.jsx'

const ACTIONS = [
  { to: '/check', key: 'check', desc: 'Paste a message, link, UPI ID or phone number to see if it looks like a scam.', accent: 'bg-navy-100 text-navy-700' },
  { to: '/report', key: 'report', desc: 'Tell the community about a scam you received so others are warned.', accent: 'bg-amber-50 text-risk-medium' },
  { to: '/learn', key: 'learn', desc: 'Short lessons and quizzes on the most common scams in India.', accent: 'bg-green-50 text-risk-low' },
]

export default function Home() {
  const [lang] = useLang()
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-navy-900 px-6 py-10 text-white shadow-card sm:px-10 sm:py-14">
        <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">Check before you click, pay or share.</h1>
        <p className="mt-3 max-w-lg text-navy-200">
          Scam Shield spots common fraud tricks in messages, links, UPI requests and calls.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/check" className="rounded-full bg-white px-5 py-2.5 font-semibold text-navy-900 shadow-sm hover:bg-navy-50">
            {t('check', lang)} →
          </Link>
          <Link to="/alerts" className="rounded-full bg-risk-high px-5 py-2.5 font-semibold text-white hover:bg-red-700">
            {t('scammed', lang)}
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {ACTIONS.map((a) => (
          <Link key={a.to} to={a.to} className="group">
            <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
              <span className={`inline-block rounded-lg px-2.5 py-1 text-sm font-semibold ${a.accent}`}>{t(a.key, lang)}</span>
              <p className="mt-3 text-navy-600">{a.desc}</p>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  )
}
