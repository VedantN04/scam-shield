// Deep links into the Check page. Used by Home, the navbar dropdown and /how-it-works.
//   /check?tab=message | qr | phone      (&q=... pre-fills and runs a check)

export const CHECK_TABS = ['message', 'qr', 'phone']

export const HINDI_EXAMPLE = 'आपका खाता आज ब्लॉक हो जाएगा। तुरंत केवाईसी अपडेट करें, ओटीपी हमें बताएं।'

export const checkHref = (tab = 'message', q) => `/check?tab=${tab}${q ? `&q=${encodeURIComponent(q)}` : ''}`

/** Engine `type` for each tab: message auto-detects text/link/UPI, QR auto-detects UPI/link, phone is forced. */
export const TAB_TYPE = { message: undefined, qr: undefined, phone: 'phone' }
