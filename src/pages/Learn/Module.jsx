import { Link, useParams } from 'react-router-dom'
import modules from '../../data/modules.js'
import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, Placeholder } from '../../layout/ui.jsx'
import { moduleTitle } from './moduleTitle.js'

export default function LearnModule() {
  const { moduleId } = useParams()
  const [lang] = useLang()
  const mod = modules.find((m) => m.id === moduleId)

  if (!mod) {
    return (
      <Card className="text-center">
        <p className="text-navy-600">Lesson not found.</p>
        <Link to="/learn" className="mt-3 inline-block font-semibold text-navy-700 underline">← {t('learn', lang)}</Link>
      </Card>
    )
  }
  return (
    <>
      <Link to="/learn" className="mb-4 inline-block text-sm font-medium text-navy-500 hover:text-navy-800">← {t('learn', lang)}</Link>
      <Placeholder title={moduleTitle(mod, lang)} subtitle="Lesson and quiz." />
    </>
  )
}
