import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation } from 'framer-motion'
import App from './App'
import { I18nProvider } from './i18n/I18nContext'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={domAnimation} strict>
      <I18nProvider>
        <App />
      </I18nProvider>
    </LazyMotion>
  </StrictMode>,
)
