import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { CHANGE_EVENT, getAttempts, getBlocked, getLang, getReports, getReviews, getRole, setLang, setRole } from '../store.js'

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback) // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

// useSyncExternalStore needs a stable snapshot, so compare by serialized value.
function useStoreValue(getter) {
  const getSnapshot = useCallback(() => JSON.stringify(getter()), [getter])
  const raw = useSyncExternalStore(subscribe, getSnapshot)
  return useMemo(() => JSON.parse(raw), [raw])
}

/** const [lang, setLang] = useLang()  — 'en' | 'hi' | 'mr' */
export function useLang() {
  return [useStoreValue(getLang), setLang]
}

/** const [role, setRole] = useRole()  — 'user' | 'reviewer' */
export function useRole() {
  return [useStoreValue(getRole), setRole]
}

export const useReports = () => useStoreValue(getReports)
export const useAttempts = () => useStoreValue(getAttempts)
export const useBlocked = () => useStoreValue(getBlocked)
export const useReviews = () => useStoreValue(getReviews)
