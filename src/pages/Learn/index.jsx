import { Link } from 'react-router-dom'
import modules from '../../data/modules.js'
import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader } from '../../layout/ui.jsx'
import { moduleTitle } from './moduleTitle.js'


export default function Learn() {
  const [lang] = useLang()
  return (
    <>
      <PageHeader title={t('learn', lang)} subtitle="Short lessons on common scams." />
      <div className="grid gap-4 sm:grid-cols-2">
        {modules.map((m) => (
          <Link key={m.id} to={`/learn/${m.id}`} className="group">
            <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
              <h2 className="text-lg font-semibold">{moduleTitle(m, lang)}</h2>
              <p className="mt-1 text-sm text-navy-500">{t('comingSoon', lang)}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
