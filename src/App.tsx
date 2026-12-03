import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Events } from './components/Events'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { useIsMobile } from './components/Motion'
import { Projects } from './components/Projects'
import { Roles } from './components/Roles'
import { SectionRail } from './components/SectionRail'
import { AdminPanelSkeleton } from './components/Skeleton'
import { useI18n } from './i18n/I18nContext'

const AdminEditor = lazy(() => import('./admin/AdminEditor').then((module) => ({ default: module.AdminEditor })))
const showAdmin = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === '1'

export default function App() {
  const { t } = useI18n()
  const isMobile = useIsMobile()

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: isMobile ? 0.3 : 0.4 }}>
      <div className="noise" aria-hidden="true" />
      <a className="skip-link" href="#main">{t('skipLink')}</a>
      <Header />
      {!showAdmin && <SectionRail />}
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Events />
        <Roles />
        <Contact />
      </main>
      <Footer />
      {showAdmin && (
        <Suspense fallback={<AdminPanelSkeleton />}>
          <AdminEditor />
        </Suspense>
      )}
    </MotionConfig>
  )
}
