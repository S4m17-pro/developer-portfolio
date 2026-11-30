import { ArrowUp, Globe } from 'lucide-react'
import { site } from '../data/site'
import { useI18n } from '../i18n/I18nContext'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer section-wrap">
      <a href="#home" className="brand" aria-label={t('brandAria')}>
        <span className="brand-mark" aria-hidden="true">{site.brandMark}</span>
        <span>{site.brand.split('/')[0]}<span className="brand-muted">{site.brandSuffix}</span></span>
      </a>
      <div className="footer-meta mono">
        <span>© {year} · {t('footerMade')}</span>
        <span>{t('footerNote')}</span>
      </div>
      <div className="footer-actions">
        <a href={site.github} target="_blank" rel="noreferrer noopener" aria-label={t('githubLabel')}><Globe size={16} aria-hidden="true" /></a>
        <a className="mono" href="#home">{t('backTop')}<ArrowUp size={14} aria-hidden="true" /></a>
      </div>
    </footer>
  )
}
