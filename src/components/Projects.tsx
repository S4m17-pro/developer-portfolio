import { useState } from 'react'
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { EditableCopy } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { localize, type Project, type ProjectCategory } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import type { TranslationKey } from '../i18n/translations'
import { AnimatedText, itemVariants, listVariants, NumberTicker } from './Motion'
import { ProjectVisual } from './ProjectVisual'
import { Reveal } from './Reveal'

type Filter = 'all' | ProjectCategory

const filters: { id: Filter; key: TranslationKey }[] = [
  { id: 'all', key: 'filterAll' },
  { id: 'featured', key: 'filterFeatured' },
  { id: 'contribution', key: 'filterContribution' },
  { id: 'academic', key: 'filterAcademic' },
]

function ProjectLinks({ project }: { project: Project }) {
  const { lang } = useI18n()
  if (project.links.length === 0) return null

  return (
    <div className="project-links">
      {project.links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noreferrer noopener">
          {localize(link.label, lang)}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}

function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const { lang, t } = useI18n()

  return (
    <m.article className="featured-project" variants={itemVariants}>
      <ProjectVisual item={project} />
      <div className="featured-copy">
        <p className="project-kicker mono">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span className="kicker-rule" aria-hidden="true" />
          <span>{localize(project.type, lang)}</span>
        </p>
        <h3>{project.title}</h3>
        <p className="project-summary">{localize(project.summary, lang)}</p>
        {project.note && <p className="project-note"><span>{t('noteLabel')} · </span>{localize(project.note, lang)}</p>}
        <ul className="tag-list">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <div className="project-bottom">
          <ProjectLinks project={project} />
          <span className="project-scope mono">{t('scopeLabel')}: {localize(project.role, lang)}</span>
        </div>
      </div>
    </m.article>
  )
}

function OtherProject({ project, index }: { project: Project; index: number }) {
  const { lang, t } = useI18n()

  return (
    <m.li className="other-project" variants={itemVariants}>
      <span className="other-index mono">{String(index + 1).padStart(2, '0')}</span>
      <ProjectVisual item={project} compact />
      <div className="other-copy">
        <div className="other-title-line">
          <h3>{project.title}</h3>
          <span className="mono">{localize(project.type, lang)}</span>
        </div>
        <p>{localize(project.summary, lang)}</p>
        <ul className="tag-list">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <p className="other-scope mono">{t('scopeLabel')}: {localize(project.role, lang)}</p>
        {project.note && <p className="other-note">{localize(project.note, lang)}</p>}
      </div>
      <div className="other-actions"><ProjectLinks project={project} /></div>
    </m.li>
  )
}

export function Projects() {
  const { t } = useI18n()
  const { content } = useContent()
  const projects = content.projects
  const [filter, setFilter] = useState<Filter>('all')
  const reduceMotion = useReducedMotion()

  const visible = projects.filter((project) => filter === 'all' || project.categories.includes(filter))
  const featured = visible.filter((project) => project.featured)
  const others = visible.filter((project) => !project.featured)

  const count = (id: Filter) => id === 'all'
    ? projects.length
    : projects.filter((project) => project.categories.includes(id)).length

  const resultsProps = reduceMotion
    ? { initial: false as const }
    : { variants: listVariants, initial: 'hidden' as const, animate: 'show' as const, exit: { opacity: 0, y: -8 } }

  return (
    <section className="section-wrap work-section" id="work" aria-labelledby="work-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><EditableCopy k="workLabel" /></p>
        <div className="work-heading-row">
          <h2 id="work-title"><AnimatedText text={t('workTitleA')} inView editableKey="workTitleA" /> <AnimatedText text={t('workTitleB')} className="muted-title" inView editableKey="workTitleB" /></h2>
          <p><EditableCopy k="workIntro" multiline /></p>
        </div>

        <LayoutGroup id="portfolio-filters">
          <div className="filters" role="group" aria-label={t('filterLabel')}>
            {filters.map((item) => (
              <m.button
                key={item.id}
                type="button"
                className={filter === item.id ? 'filter active' : 'filter'}
                aria-pressed={filter === item.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => setFilter(item.id)}
              >
                {filter === item.id && (
                  <m.span
                    className="filter-pill"
                    layoutId="filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="filter-content">{t(item.key)} <NumberTicker value={count(item.id)} /></span>
              </m.button>
            ))}
          </div>
        </LayoutGroup>
      </Reveal>

      {visible.length === 0 && <p className="empty-state"><EditableCopy k="emptyState" /></p>}

      <AnimatePresence mode="wait">
        <m.div key={filter} className="projects-results" {...resultsProps}>
          {featured.length > 0 && (
            <div className="project-group">
              <div className="group-heading"><h3><EditableCopy k="featuredHeading" /></h3><NumberTicker value={featured.length} /></div>
              <m.div className="featured-list" variants={listVariants}>
                {featured.map((project, index) => <FeaturedProject key={project.id} project={project} index={index} />)}
              </m.div>
            </div>
          )}

          {others.length > 0 && (
            <div className="project-group">
              <div className="group-heading"><h3><EditableCopy k="otherHeading" /></h3><NumberTicker value={others.length} /></div>
              <m.ol className="other-list" variants={listVariants}>
                {others.map((project, index) => <OtherProject key={project.id} project={project} index={index} />)}
              </m.ol>
            </div>
          )}
        </m.div>
      </AnimatePresence>

      <p className="footnote mono"><EditableCopy k="footnote" /></p>
    </section>
  )
}
