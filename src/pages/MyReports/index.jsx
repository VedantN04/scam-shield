import { useLang, useReports } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Placeholder } from '../../layout/ui.jsx'

export default function MyReports() {
  const [lang] = useLang()
  const reports = useReports()
  return (
    <Placeholder title={t('myReports', lang)} subtitle="Reports you have submitted and their review status.">
      <p className="mt-3 text-sm text-navy-500">{reports.length} reports in the shared store.</p>
    </Placeholder>
  )
}
