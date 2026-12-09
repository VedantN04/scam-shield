// TrustLens look: light/dark theme and the page-wide threat level.
// The threat level (0 low … 3 severe) tints the whole page background (see body[data-lv] in index.css)
// and drives the "Threat:" pill in the navbar. Pages set it with useThreatLevel(level).
import { useEffect, useSyncExternalStore } from 'react'

const THEME_KEY = 'scam-shield:theme'
const EVENT = 'scam-shield:look'

let theme = 'light'
try {
  if (localStorage.getItem(THEME_KEY) === 'dark') theme = 'dark'
} catch {
  /* private mode: stay light */
}
let threat = null // null = idle

function apply() {
  document.documentElement.dataset.theme = theme
  if (threat == null) delete document.body.dataset.lv
  else document.body.dataset.lv = String(threat)
}
apply()

function emit() {
  apply()
  window.dispatchEvent(new Event(EVENT))
}

const subscribe = (cb) => {
  window.addEventListener(EVENT, cb)
  return () => window.removeEventListener(EVENT, cb)
}

export function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* ignore */
  }
  emit()
}

export function setThreat(level) {
  const next = level == null ? null : Math.max(0, Math.min(3, level))
  if (next === threat) return
  threat = next
  emit()
}

export const useTheme = () => useSyncExternalStore(subscribe, () => theme)
export const useThreat = () => useSyncExternalStore(subscribe, () => threat)

/** Sets the page threat level while the calling page is mounted; null means idle. */
export function useThreatLevel(level) {
  useEffect(() => {
    setThreat(level)
  }, [level])
  useEffect(() => () => setThreat(null), [])
}

/** Checker result → threat level, consistent with the result's own risk label. */
export function levelFromResult(result) {
  if (!result) return null
  if (result.matched === false) return 1 // unknown pattern: never show the green "safe" tint
  if (result.risk === 'high') return result.score >= 75 ? 3 : 2
  if (result.risk === 'medium') return result.score >= 50 ? 2 : 1
  return 0
}

export const THREAT_COLORS = ['var(--color-safe)', 'var(--color-warning)', 'var(--color-orange)', 'var(--color-danger)']
