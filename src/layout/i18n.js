// UI strings for the shell. Pages can add their own keys here or keep a local table.
export const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'mr', label: 'मराठी' },
]

const STRINGS = {
  en: {
    appName: 'Scam Shield',
    check: 'Check',
    report: 'Report',
    alerts: 'Alerts',
    learn: 'Learn',
    myReports: 'My Reports',
    admin: 'Admin',
    scammed: "I've been scammed",
    user: 'User',
    reviewer: 'Reviewer',
    language: 'Language',
    menu: 'Menu',
    comingSoon: 'Coming soon',
    helpline: 'Cyber fraud helpline: 1930 · cybercrime.gov.in',
  },
  hi: {
    appName: 'स्कैम शील्ड',
    check: 'जाँचें',
    report: 'रिपोर्ट करें',
    alerts: 'अलर्ट',
    learn: 'सीखें',
    myReports: 'मेरी रिपोर्ट्स',
    admin: 'एडमिन',
    scammed: 'मेरे साथ धोखा हुआ',
    user: 'उपयोगकर्ता',
    reviewer: 'समीक्षक',
    language: 'भाषा',
    menu: 'मेनू',
    comingSoon: 'जल्द आ रहा है',
    helpline: 'साइबर धोखाधड़ी हेल्पलाइन: 1930 · cybercrime.gov.in',
  },
  mr: {
    appName: 'स्कॅम शील्ड',
    check: 'तपासा',
    report: 'तक्रार करा',
    alerts: 'सूचना',
    learn: 'शिका',
    myReports: 'माझ्या तक्रारी',
    admin: 'प्रशासक',
    scammed: 'माझी फसवणूक झाली',
    user: 'वापरकर्ता',
    reviewer: 'परीक्षक',
    language: 'भाषा',
    menu: 'मेनू',
    comingSoon: 'लवकरच येत आहे',
    helpline: 'सायबर फसवणूक हेल्पलाइन: 1930 · cybercrime.gov.in',
  },
}

/** t('check', lang) — falls back to English, then to the key. */
export function t(key, lang = 'en') {
  return STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key
}
