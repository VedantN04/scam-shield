import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Placeholder } from '../../layout/ui.jsx'

// Engine: import { analyze } from '../../checker/index.js'
export default function Check() {
  const [lang] = useLang()
  return <Placeholder title={t('check', lang)} subtitle="Check a message, link, UPI ID, phone number or QR code." />
}
