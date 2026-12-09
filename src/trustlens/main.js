// Boots Anaisha's TrustLens front end (public/trustlens/app.js) on our backend.
// app.js is a classic script with inline onclick handlers, so it runs as-is; it only talks to the
// backend through window.TLB, which this module sets up first.
import { WEIGHTS } from '../checker/flags.js'
import { getBlocked, getReports, setReports, setRole } from '../store.js'
import { compareResults, reviewStats, splitPanels, statusOf, threatLevel } from '../lib/review.js'
import {
  ensureReviewsSeeded,
  reopen,
  resetBoard,
  reviewItem,
  startDemo,
  syncReportsToBoard,
} from '../lib/reviewActions.js'
import { getReviews } from '../store.js'
import { analyseTL, reportFromTL, reportToTL } from './bridge.js'
import { readQrFromFile } from '../lib/qrImage.js'
import { normScamId } from '../lib/reports.js'

const typeOf = (value) => {
  const t = value && analyseTL('message', value, { reports: getReports(), blocked: getBlocked() }).result.scamType
  return t ? normScamId(t) : null
}
const scoreOf = (value) => analyseTL('message', value, { reports: getReports(), blocked: getBlocked() }).result.score

window.TLB = {
  ruleCount: Object.keys(WEIGHTS).length,

  /** TrustLens analyse(mode, text) -> { fs, marks } from our engine (with community reports + blocklist). */
  /** Result language follows the input: Devanagari -> Hindi / Marathi, otherwise English. */
  analyse: (mode, text) => {
    const { fs, marks, lang, level, sentences } = analyseTL(mode, text, { reports: getReports(), blocked: getBlocked() })
    return { fs, marks, lang, level, sentences }
  },

  /** Reports for TrustLens, read from store.js. */
  loadReports: () => getReports().map((r) => reportToTL(r, scoreOf)),

  /** Write TrustLens' edited report list back to store.js (keeps every original field). */
  saveReports: (views) => {
    const byId = new Map(getReports().map((r) => [r.id, r]))
    setReports(views.map((v) => reportFromTL(v, byId.get(v._id), typeOf)))
  },

  setRole,

  /** QR codes, decoded on this device with jsQR (src/checker/qr.js). Each returns the text, or null if no QR. */
  qr: {
    fromFile: (file) => readQrFromFile(file),
    fromUrl: async (src) => readQrFromFile(await (await fetch(src)).blob()),
  },

  /** J.A.R.V.I.S. vs U.L.T.R.O.N. review board (src/lib/review.js + reviewActions.js). */
  board: {
    ensure: ensureReviewsSeeded,
    sync: syncReportsToBoard,
    items: getReviews,
    split: splitPanels,
    threat: threatLevel,
    stats: reviewStats,
    compare: compareResults,
    status: statusOf,
    startDemo,
    review: reviewItem,
    reopen,
    reset: resetBoard,
  },
}

// Start the front end once the backend is ready.
const s = document.createElement('script')
s.src = '/trustlens/app.js'
document.body.appendChild(s)
