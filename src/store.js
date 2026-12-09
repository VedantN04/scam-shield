// Shared app state in localStorage. Every setter fires a 'scam-shield:change' event
// so the hooks in src/hooks/ re-render any page that reads the changed key.
import seedReports from './data/seedReports.json'

const PREFIX = 'scam-shield:'
const KEYS = {
  role: 'role',
  lang: 'lang',
  reports: 'reports',
  attempts: 'attempts',
  blocked: 'blocked',
  seeded: 'seeded',
  reviews: 'reviews',
}
export const CHANGE_EVENT = 'scam-shield:change'

export const ROLES = ['user', 'reviewer']
export const LANGS = ['en', 'hi', 'mr']

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }))
  return value
}

const newId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

// Seed shared reports once, on first load.
function seed() {
  if (read(KEYS.seeded, false)) return
  if (read(KEYS.reports, null) == null) localStorage.setItem(PREFIX + KEYS.reports, JSON.stringify(seedReports))
  localStorage.setItem(PREFIX + KEYS.seeded, 'true')
}
seed()

// Role: 'user' | 'reviewer'
export const getRole = () => {
  const r = read(KEYS.role, 'user')
  return ROLES.includes(r) ? r : 'user'
}
export const setRole = (role) => write(KEYS.role, ROLES.includes(role) ? role : 'user')

// Language: 'en' | 'hi' | 'mr'
export const getLang = () => {
  const l = read(KEYS.lang, 'en')
  return LANGS.includes(l) ? l : 'en'
}
export const setLang = (lang) => write(KEYS.lang, LANGS.includes(lang) ? lang : 'en')

// Reports (shared community reports, newest first)
export const getReports = () => read(KEYS.reports, [])
export function addReport(report) {
  const full = {
    id: newId('rpt'),
    createdAt: new Date().toISOString(),
    status: 'unverified',
    ...report,
  }
  write(KEYS.reports, [full, ...getReports()])
  return full
}
/** Replace the whole report list (used by the TrustLens bridge, which edits reports in place). */
export const setReports = (list) => write(KEYS.reports, list)

export function updateReport(id, changes) {
  let updated = null
  const next = getReports().map((r) => {
    if (r.id !== id) return r
    updated = { ...r, ...changes, id: r.id, updatedAt: new Date().toISOString() }
    return updated
  })
  write(KEYS.reports, next)
  return updated
}

// Attempts (things this user checked, newest first)
export const getAttempts = () => read(KEYS.attempts, [])
export function addAttempt(attempt) {
  const full = { id: newId('att'), createdAt: new Date().toISOString(), ...attempt }
  write(KEYS.attempts, [full, ...getAttempts()])
  return full
}

// Blocked numbers ({ number, blockedAt }). Passed to analyze() as `blocked`.
const digits = (n) => String(n ?? '').replace(/\D/g, '').slice(-10)
export const getBlocked = () => read(KEYS.blocked, [])
export function blockNumber(number, extra = {}) {
  const list = getBlocked()
  if (!digits(number) || list.some((b) => digits(b.number) === digits(number))) return list
  return write(KEYS.blocked, [{ number: String(number).trim(), blockedAt: new Date().toISOString(), ...extra }, ...list])
}

// Review board items (J.A.R.V.I.S. / U.L.T.R.O.N.), newest first. Shape + rules in src/lib/review.js;
// seeding and actions in src/lib/reviewActions.js. `null` = never seeded.
export const getReviews = () => read(KEYS.reviews, null) ?? []
export const reviewsSeeded = () => read(KEYS.reviews, null) != null
export const setReviews = (items) => write(KEYS.reviews, items)
export const newReviewId = () => newId('rev')

export function addReviewItem(item) {
  write(KEYS.reviews, [item, ...getReviews()])
  return item
}

/**
 * Replace an item by id. The stored `automated` result always wins: a write can never
 * overwrite what the automated check originally said.
 */
export function saveReviewItem(item) {
  let saved = null
  const next = getReviews().map((it) => {
    if (it.id !== item.id) return it
    saved = { ...item, automated: it.automated }
    return saved
  })
  write(KEYS.reviews, next)
  return saved
}
