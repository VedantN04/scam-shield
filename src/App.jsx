import { Route, Routes } from 'react-router-dom'
import Layout from './layout/Layout.jsx'
import Home from './pages/Home/index.jsx'
import Check from './pages/Check/index.jsx'
import Report from './pages/Report/index.jsx'
import MyReports from './pages/MyReports/index.jsx'
import Admin from './pages/Admin/index.jsx'
import Alerts from './pages/Alerts/index.jsx'
import Learn from './pages/Learn/index.jsx'
import LearnModule from './pages/Learn/Module.jsx'
import HowItWorks from './pages/HowItWorks/index.jsx'
import Defence from './pages/Defence/index.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="check" element={<Check />} />
        <Route path="report" element={<Report />} />
        <Route path="my-reports" element={<MyReports />} />
        <Route path="admin" element={<Admin />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="learn" element={<Learn />} />
        <Route path="learn/:moduleId" element={<LearnModule />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="defence" element={<Defence />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
