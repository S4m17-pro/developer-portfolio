import { m, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Building2, CalendarClock, MapPin, ShieldCheck } from 'lucide-react'
import { EditableCopy } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { localize, type PortfolioRole } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import { itemVariants, listVariants } from './Motion'
import { ProjectVisual } from './ProjectVisual'
import { Reveal } from './Reveal'

function RoleLinks({ role }: { role: PortfolioRole }) {
  const { lang } = useI18n()
  if (role.links.length === 0) return null

  return (
    <div className="project-links">
      {role.links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noreferrer noopener">
          {localize(link.label, lang)}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}

function RoleCard({ role, index }: { role: PortfolioRole; index: number }) {
  const { lang, t } = useI18n()

  return (
    <m.li className={`role-card accent-${role.accent} shine`} variants={itemVariants}>
      <div className="role-top">
        <span className="role-index mono">{String(index + 1).padStart(2, '0')}</span>
        <span className="role-period mono"><CalendarClock size={13} aria-hidden="true" />{localize(role.period, lang)}</span>
      </div>

      <div className="role-main">
        <div className="role-copy">
          <h3>{role.title}</h3>
          <p className="role-summary">{localize(role.summary, lang)}</p>

          <div className="role-facts">
            <p><Building2 size={13} aria-hidden="true" /><span className="mono">{t('roleOrganizationLabel')}:</span> {localize(role.organization, lang)}</p>
            <p><MapPin size={13} aria-hidden="true" /><span className="mono">{t('roleLocationLabel')}:</span> {localize(role.location, lang)}</p>
          </div>

          <div className="role-responsibilities">
            <p className="role-responsibilities-label mono"><ShieldCheck size={14} aria-hidden="true" />{t('responsibilitiesLabel')}</p>
            <ul>{role.responsibilities[lang].map((item) => <li key={item}>{item}</li>)}</ul>
          </div>

          <ul className="tag-list">{role.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          <div className="role-bottom"><RoleLinks role={role} /></div>
        </div>

        <div className="role-evidence">
          <ProjectVisual item={{ id: role.id, title: role.title, accent: role.accent, media: role.media }} />
          <p className="role-evidence-label mono">{t('roleEvidenceLabel')}</p>
        </div>
      </div>
    </m.li>
  )
}

export function Roles() {
  const { content } = useContent()
  const roles = content.roles
  const reduceMotion = useReducedMotion()

  if (roles.length === 0) return null

  const resultsProps = reduceMotion
    ? { initial: false as const }
    : { variants: listVariants, initial: 'hidden' as const, animate: 'show' as const }

  return (
    <section className="section-wrap roles-section" id="roles" aria-labelledby="roles-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><EditableCopy k="rolesLabel" /></p>
        <div className="work-heading-row">
          <h2 id="roles-title"><EditableCopy k="rolesTitleA" /> <EditableCopy k="rolesTitleB" className="muted-title" /></h2>
          <p><EditableCopy k="rolesIntro" multiline /></p>
        </div>
      </Reveal>

      <m.ol className="role-list" {...resultsProps}>
        {roles.map((role, index) => <RoleCard key={role.id} role={role} index={index} />)}
      </m.ol>
    </section>
  )
}