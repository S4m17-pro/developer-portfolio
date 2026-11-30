import { ArrowUpRight, Briefcase, FileText, Mail, MapPin } from 'lucide-react'
import { site } from '../data/site'
import { useI18n } from '../i18n/I18nContext'
import { AnimatedText } from './Motion'
import { Reveal } from './Reveal'

export function Contact() {
  const { t } = useI18n()

  const items = [
    { key: 'email', value: site.contact.email, placeholder: t('emailPending'), icon: Mail, href: site.contact.email ? `mailto:${site.contact.email}` : '' },
    { key: 'linkedin', value: site.contact.linkedin, placeholder: t('linkedinPending'), icon: Briefcase, href: site.contact.linkedin },
    { key: 'cv', value: site.contact.cv, placeholder: t('cvPending'), icon: FileText, href: site.contact.cv },
    { key: 'location', value: site.contact.location, placeholder: t('locationPending'), icon: MapPin, href: '' },
  ]

  return (
    <section className="section-wrap contact-section" id="contact" aria-labelledby="contact-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><span>{t('contactLabel')}</span></p>
        <div className="contact-panel shine">
          <div>
            <h2 id="contact-title"><AnimatedText text={t('contactTitleA')} inView /><AnimatedText text={t('contactTitleB')} className="gradient-text" inView /></h2>
            <p className="contact-text">{t('contactText')}</p>
          </div>
          <a className="contact-cta" href={site.github} target="_blank" rel="noreferrer noopener">
            {t('contactCta')}<ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <span className="contact-decoration" aria-hidden="true">✳</span>
        </div>

        <div className="contact-details">
          <p className="mono find-me">{t('findMe')}</p>
          <a className="contact-link" href={site.github} target="_blank" rel="noreferrer noopener">{t('githubLabel')} <ArrowUpRight size={14} aria-hidden="true" /></a>
          {items.map((item) => {
            const Icon = item.icon
            return item.href ? (
              <a key={item.key} className="contact-link" href={item.href} target="_blank" rel="noreferrer noopener">
                <Icon size={14} aria-hidden="true" />{item.value}
              </a>
            ) : (
              <span key={item.key} className="contact-pending"><Icon size={14} aria-hidden="true" />{item.placeholder}</span>
            )
          })}
        </div>
        <p className="contact-caution mono">{t('contactPendingNote')}</p>
      </Reveal>
    </section>
  )
}
