import { ArrowUpRight, Briefcase, FileText, Mail, MapPin, type LucideIcon } from 'lucide-react'
import { EditableCopy, EditableRaw } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { useI18n } from '../i18n/I18nContext'
import { AnimatedText } from './Motion'
import { Reveal } from './Reveal'

type ContactKey = 'email' | 'linkedin' | 'cv' | 'location'

type ContactItem = {
  key: ContactKey
  label: string
  value: string
  placeholder: string
  icon: LucideIcon
  href: string
}

export function Contact() {
  const { t } = useI18n()
  const { content, update, admin, editing } = useContent()
  const site = content.site
  const inline = admin && editing

  const items: ContactItem[] = [
    { key: 'email', label: 'Correo electrónico', value: site.contact.email, placeholder: t('emailPending'), icon: Mail, href: site.contact.email ? `mailto:${site.contact.email}` : '' },
    { key: 'linkedin', label: 'LinkedIn', value: site.contact.linkedin, placeholder: t('linkedinPending'), icon: Briefcase, href: site.contact.linkedin },
    { key: 'cv', label: 'Hoja de vida', value: site.contact.cv, placeholder: t('cvPending'), icon: FileText, href: site.contact.cv },
    { key: 'location', label: 'Ubicación', value: site.contact.location, placeholder: t('locationPending'), icon: MapPin, href: '' },
  ]

  return (
    <section className="section-wrap contact-section" id="contact" aria-labelledby="contact-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><EditableCopy k="contactLabel" /></p>
        <div className="contact-panel shine">
          <div>
            <h2 id="contact-title"><AnimatedText text={t('contactTitleA')} inView editableKey="contactTitleA" /><AnimatedText text={t('contactTitleB')} className="gradient-text" inView editableKey="contactTitleB" /></h2>
            <p className="contact-text"><EditableCopy k="contactText" multiline /></p>
          </div>
          <a className="contact-cta" href={site.github} target="_blank" rel="noreferrer noopener">
            {t('contactCta')}<ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <img
            className="contact-decoration"
            src={`${import.meta.env.BASE_URL}brand/deku-lion-color.svg`}
            alt=""
            aria-hidden="true"
            width="240"
            height="184"
          />
        </div>

        <div className="contact-details">
          <p className="mono find-me"><EditableCopy k="findMe" /></p>
          <a className="contact-link" href={site.github} target="_blank" rel="noreferrer noopener">{t('githubLabel')} <ArrowUpRight size={14} aria-hidden="true" /></a>
          {items.map((item) => {
            const Icon = item.icon
            const value = (
              <EditableRaw
                value={item.value}
                label={item.label}
                placeholder={item.placeholder}
                onChange={(next) => update((draft) => { draft.site.contact[item.key] = next })}
              />
            )
            if (inline) {
              return <span key={item.key} className="contact-link"><Icon size={14} aria-hidden="true" />{value}</span>
            }
            return item.href ? (
              <a key={item.key} className="contact-link" href={item.href} target="_blank" rel="noreferrer noopener">
                <Icon size={14} aria-hidden="true" />{value}
              </a>
            ) : (
              <span key={item.key} className="contact-pending"><Icon size={14} aria-hidden="true" />{value}</span>
            )
          })}
        </div>
        <p className="contact-caution mono"><EditableCopy k="contactPendingNote" /></p>
      </Reveal>
    </section>
  )
}
