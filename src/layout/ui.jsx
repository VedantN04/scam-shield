// Small shared building blocks so every page looks consistent.
import { useLang } from '../hooks/useStore.js'
import { t } from './i18n.js'

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-navy-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function Card({ className = '', children, ...props }) {
  return (
    <div className={`card ${className}`} {...props}>
      {children}
    </div>
  )
}

const RISK_STYLES = {
  high: 'bg-red-50 text-risk-high ring-red-200',
  medium: 'bg-amber-50 text-risk-medium ring-amber-200',
  low: 'bg-green-50 text-risk-low ring-green-200',
}

/** <RiskBadge risk="high|medium|low">label</RiskBadge> */
export function RiskBadge({ risk = 'low', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${RISK_STYLES[risk] ?? RISK_STYLES.low}`}>
      {children ?? risk}
    </span>
  )
}

/** Placeholder body for pages that teammates will fill in. */
export function Placeholder({ title, subtitle, children }) {
  const [lang] = useLang()
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="border-2 border-dashed border-navy-200 bg-white/60 text-center shadow-none ring-0">
        <p className="text-lg font-semibold text-navy-700">{t('comingSoon', lang)}</p>
        {children}
      </Card>
    </>
  )
}
