// Small shared building blocks so every page looks consistent.
import { useLang } from '../hooks/useStore.js'
import { t } from './i18n.js'

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-fg sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-muted">{subtitle}</p>}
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
  high: 'bg-danger/12 text-danger ring-danger/35',
  medium: 'bg-warning/12 text-warning ring-warning/35',
  low: 'bg-safe/12 text-safe ring-safe/35',
}
const RISK_DOT = { high: 'bg-danger', medium: 'bg-warning', low: 'bg-safe' }

/** <RiskBadge risk="high|medium|low">label</RiskBadge> */
export function RiskBadge({ risk = 'low', className = '', children }) {
  const key = RISK_STYLES[risk] ? risk : 'low'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${RISK_STYLES[key]} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${RISK_DOT[key]}`} aria-hidden="true" />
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
      <div className="rounded-2xl border border-dashed border-border-strong bg-surface/50 p-8 text-center">
        <p className="text-lg font-semibold text-fg">{t('comingSoon', lang)}</p>
        {children}
      </div>
    </>
  )
}
