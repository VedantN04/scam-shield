import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, Placeholder } from '../../layout/ui.jsx'

export default function Alerts() {
  const [lang] = useLang()
  return (
    <div className="space-y-6">
      <Card className="border-l-4 border-risk-high">
        <p className="font-semibold text-risk-high">Lost money? Act fast.</p>
        <p className="mt-1 text-navy-700">
          Call <a href="tel:1930" className="font-bold underline">1930</a> and report at{' '}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="font-bold underline">cybercrime.gov.in</a>.
          Tell your bank right away.
        </p>
      </Card>
      <Placeholder title={t('alerts', lang)} subtitle="What to do if you've been scammed, and recent scam alerts." />
    </div>
  )
}
