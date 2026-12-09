import { Link } from 'react-router-dom'
import modules from '../../data/modules.js'
import { useAttempts, useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader } from '../../layout/ui.jsx'
import { moduleTitle } from './moduleTitle.js'
import { averagePercent, bestByModule, percent, quizAttempts } from './quizStats.js'

export default function Learn() {
  const [lang] = useLang()
  const attempts = useAttempts()
  const best = bestByModule(attempts)
  const completed = modules.filter((m) => m.id in best).length
  const recent = quizAttempts(attempts).slice(0, 5) // store keeps newest first

  return (
    <>
      <PageHeader title={t('learn', lang)} subtitle="Understand common scams, spot the warning signs, and test yourself." />

      <Card className="mb-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-navy-900">Your learning progress</h2>
          <span className="text-sm font-semibold text-navy-700">
            {completed}/{modules.length} completed
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-navy-100" role="progressbar" aria-valuemin={0} aria-valuemax={modules.length} aria-valuenow={completed}>
          <div className="h-full rounded-full bg-navy-700 transition-all duration-500" style={{ width: `${(completed / modules.length) * 100}%` }} />
        </div>
        <p className="mt-3 text-sm text-navy-500">Average quiz score: {averagePercent(attempts)}%</p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => {
          const done = m.id in best
          return (
            <Link key={m.id} to={`/learn/${m.id}`} className="group">
              <Card className="flex h-full flex-col transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
                <h2 className="text-lg font-semibold text-navy-900">{moduleTitle(m, lang)}</h2>
                <p className="mt-1 line-clamp-3 flex-1 text-sm text-navy-500">{m.howItWorks}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className={done ? 'font-medium text-risk-low' : 'text-navy-500'}>
                    {done ? `✓ Completed · best ${best[m.id]}%` : '○ Not completed'}
                  </span>
                  <span className="font-semibold text-navy-700 group-hover:underline">{done ? 'Retake →' : 'Start →'}</span>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Recent quiz attempts</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-navy-500">No quiz attempts yet.</p>
        ) : (
          <ul className="space-y-2">
            {recent.map((a) => {
              const m = modules.find((x) => x.id === a.moduleId)
              return (
                <li key={a.id}>
                  <Card className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="font-medium text-navy-800">{m ? moduleTitle(m, lang) : 'Learning module'}</span>
                    <span className="text-sm text-navy-500">
                      {a.score}/{a.total} ({percent(a)}%) · {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}
