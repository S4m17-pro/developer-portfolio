import { ArrowUp, Globe } from 'lucide-react'
import { EditableCopy } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { useI18n } from '../i18n/I18nContext'

export function Footer() {
  const { t } = useI18n()
  const { content } = useContent()
  const site = content.site
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer section-wrap">
      <a href="#home" className="brand" aria-label={t('brandAria')}>
        <img className="brand-mark" src={`${import.meta.env.BASE_URL}brand/deku-lion-icon-lime.svg`} alt="" aria-hidden="true" width="28" height="28" />
        <span>{site.brand.split('/')[0]}<span className="brand-muted">{site.brandSuffix}</span></span>
      </a>
      <div className="footer-meta mono">
        <span>© {year} · <EditableCopy k="footerMade" /></span>
        <span><EditableCopy k="footerNote" /></span>
      </div>
      <div className="footer-actions">
        <a href={site.github} target="_blank" rel="noreferrer noopener" aria-label={t('githubLabel')}><Globe size={16} aria-hidden="true" /></a>
        <a className="mono" href="#home">{t('backTop')}<ArrowUp size={14} aria-hidden="true" /></a>
      </div>
    </footer>
  )
}
