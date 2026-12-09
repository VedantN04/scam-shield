import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Placeholder } from '../../layout/ui.jsx'

// Save with addReport() from '../../store.js'
export default function Report() {
  const [lang] = useLang()
  return <Placeholder title={t('report', lang)} subtitle="Report a scam so others can be warned." />
}
