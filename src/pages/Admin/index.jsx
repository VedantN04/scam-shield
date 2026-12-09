import { useLang, useRole } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader, Placeholder } from '../../layout/ui.jsx'

// Review queue: getReports() / updateReport(id, { status }) from '../../store.js'
export default function Admin() {
  const [lang] = useLang()
  const [role, setRole] = useRole()

  if (role !== 'reviewer') {
    return (
      <>
        <PageHeader title={t('admin', lang)} />
        <Card className="text-center">
          <p className="text-navy-600">This page is for reviewers.</p>
          <button
            type="button"
            onClick={() => setRole('reviewer')}
            className="mt-4 rounded-full bg-navy-900 px-5 py-2 font-semibold text-white hover:bg-navy-800"
          >
            Switch to {t('reviewer', lang)}
          </button>
        </Card>
      </>
    )
  }
  return <Placeholder title={t('admin', lang)} subtitle="Review and verify community reports." />
}
