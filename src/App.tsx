import { About } from './components/About'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { useI18n } from './i18n/I18nContext'

export default function App() {
  const { t } = useI18n()

  return (
    <>
      <div className="noise" aria-hidden="true" />
      <a className="skip-link" href="#main">{t('skipLink')}</a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
