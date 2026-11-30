import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'
import { localize, type Project, type ProjectCategory } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import type { TranslationKey } from '../i18n/translations'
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
    <article className="featured-project">
      <ProjectVisual project={project} />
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
    </article>
  )
}

function OtherProject({ project, index }: { project: Project; index: number }) {
  const { lang, t } = useI18n()

  return (
    <li className="other-project">
      <span className="other-index mono">{String(index + 1).padStart(2, '0')}</span>
      <ProjectVisual project={project} compact />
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
    </li>
  )
}

export function Projects() {
  const { t } = useI18n()
  const [filter, setFilter] = useState<Filter>('all')

  const visible = projects.filter((project) => filter === 'all' || project.categories.includes(filter))
  const featured = visible.filter((project) => project.featured)
  const others = visible.filter((project) => !project.featured)

  const count = (id: Filter) => id === 'all'
    ? projects.length
    : projects.filter((project) => project.categories.includes(id)).length

  return (
    <section className="section-wrap work-section" id="work" aria-labelledby="work-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><span>{t('workLabel')}</span></p>
        <div className="work-heading-row">
          <h2 id="work-title"><span>{t('workTitleA')}</span> <span className="muted-title">{t('workTitleB')}</span></h2>
          <p>{t('workIntro')}</p>
        </div>

        <div className="filters" role="group" aria-label={t('filterLabel')}>
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? 'filter active' : 'filter'}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {t(item.key)} <span className="mono">{String(count(item.id)).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      </Reveal>

      {visible.length === 0 && <p className="empty-state">{t('emptyState')}</p>}

      {featured.length > 0 && (
        <div className="project-group">
          <div className="group-heading"><h3>{t('featuredHeading')}</h3><span className="mono">{String(featured.length).padStart(2, '0')}</span></div>
          <div className="featured-list">
            {featured.map((project, index) => <FeaturedProject key={project.id} project={project} index={index} />)}
          </div>
        </div>
      )}

      {others.length > 0 && (
        <div className="project-group">
          <div className="group-heading"><h3>{t('otherHeading')}</h3><span className="mono">{String(others.length).padStart(2, '0')}</span></div>
          <ol className="other-list">
            {others.map((project, index) => <OtherProject key={project.id} project={project} index={index} />)}
          </ol>
        </div>
      )}

      <p className="footnote mono">{t('footnote')}</p>
    </section>
  )
}
