import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useLang } from '../hooks/useStore.js'
import Navbar from './Navbar.jsx'
import { t } from './i18n.js'

export default function Layout() {
  const [lang] = useLang()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-navy-100 bg-white py-4 text-center text-sm text-navy-500">
        {t('helpline', lang)}
      </footer>
    </div>
  )
}
