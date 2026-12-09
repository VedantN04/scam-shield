// Hindi title when available; Marathi falls back to English until Akshita adds titleMr.
export const moduleTitle = (m, lang) => (lang === 'hi' && m.titleHi) || (lang === 'mr' && m.titleMr) || m.title
