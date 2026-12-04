import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation } from 'framer-motion'
import App from './App'
import { ContentProvider } from './content/ContentContext'
import { I18nProvider } from './i18n/I18nContext'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={domAnimation} strict>
      <ContentProvider>
        <I18nProvider>
          <App />
        </I18nProvider>
      </ContentProvider>
    </LazyMotion>
  </StrictMode>,
)
