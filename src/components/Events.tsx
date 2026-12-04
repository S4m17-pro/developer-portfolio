import { useState } from 'react'
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Building2, GraduationCap, MapPin, UserRound } from 'lucide-react'
import { EditableCopy } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { localize, type EventKind, type PortfolioEvent } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import type { TranslationKey } from '../i18n/translations'
import { AnimatedText, itemVariants, listVariants, NumberTicker } from './Motion'
import { Reveal } from './Reveal'

type Filter = 'all' | EventKind

const filters: { id: Filter; key: TranslationKey }[] = [
  { id: 'all', key: 'eventFilterAll' },
  { id: 'hackathon', key: 'eventFilterHackathon' },
  { id: 'conference', key: 'eventFilterConference' },
  { id: 'bootcamp', key: 'eventFilterBootcamp' },
  { id: 'workshop', key: 'eventFilterWorkshop' },
  { id: 'course', key: 'eventFilterCourse' },
]

const kindLabels: Record<EventKind, TranslationKey> = {
  hackathon: 'eventFilterHackathon',
  conference: 'eventFilterConference',
  bootcamp: 'eventFilterBootcamp',
  workshop: 'eventFilterWorkshop',
  course: 'eventFilterCourse',
}

function EventLinks({ event }: { event: PortfolioEvent }) {
  const { lang } = useI18n()
  if (event.links.length === 0) return null

  return (
    <div className="project-links">
      {event.links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noreferrer noopener">
          {localize(link.label, lang)}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}

function EventCard({ event, index }: { event: PortfolioEvent; index: number }) {
  const { lang, t } = useI18n()

  return (
    <m.li className={`event-card accent-${event.accent} shine`} variants={itemVariants}>
      <div className="event-top">
        <span className="event-index mono">{String(index + 1).padStart(2, '0')}</span>
        <span className="event-kind mono">{t(kindLabels[event.kind])}</span>
        <span className="event-date mono">{localize(event.date, lang)}</span>
      </div>

      <h3>{event.title}</h3>
      <p className="event-summary">{localize(event.summary, lang)}</p>

      <div className="event-facts">
        <p><UserRound size={13} aria-hidden="true" /><span className="mono">{t('eventParticipationLabel')}:</span> {localize(event.participation, lang)}</p>
        <p><Building2 size={13} aria-hidden="true" /><span className="mono">{t('eventOrganizerLabel')}:</span> {localize(event.organizer, lang)}</p>
        <p><MapPin size={13} aria-hidden="true" /><span className="mono">{t('eventLocationLabel')}:</span> {localize(event.location, lang)}</p>
      </div>

      <div className="event-learnings">
        <p className="event-learnings-label mono"><GraduationCap size={14} aria-hidden="true" />{t('learningsLabel')}</p>
        <ul>{event.learnings[lang].map((learning) => <li key={learning}>{learning}</li>)}</ul>
      </div>

      <ul className="tag-list">{event.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
      <div className="event-bottom"><EventLinks event={event} /></div>
    </m.li>
  )
}

export function Events() {
  const { t } = useI18n()
  const { content } = useContent()
  const events = content.events
  const [filter, setFilter] = useState<Filter>('all')
  const reduceMotion = useReducedMotion()

  const visible = events.filter((event) => filter === 'all' || event.kind === filter)
  const count = (id: Filter) => id === 'all'
    ? events.length
    : events.filter((event) => event.kind === id).length

  const resultsProps = reduceMotion
    ? { initial: false as const }
    : { variants: listVariants, initial: 'hidden' as const, animate: 'show' as const, exit: { opacity: 0, y: -8 } }

  return (
    <section className="section-wrap events-section" id="events" aria-labelledby="events-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><EditableCopy k="eventsLabel" /></p>
        <div className="work-heading-row">
          <h2 id="events-title"><AnimatedText text={t('eventsTitleA')} inView editableKey="eventsTitleA" /> <AnimatedText text={t('eventsTitleB')} className="muted-title" inView editableKey="eventsTitleB" /></h2>
          <p><EditableCopy k="eventsIntro" multiline /></p>
        </div>

        <LayoutGroup id="event-filters">
          <div className="filters" role="group" aria-label={t('eventFilterLabel')}>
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
                    layoutId="event-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="filter-content">{t(item.key)} <NumberTicker value={count(item.id)} /></span>
              </m.button>
            ))}
          </div>
        </LayoutGroup>
      </Reveal>

      {visible.length === 0 && <p className="empty-state"><EditableCopy k="eventEmptyState" /></p>}

      <AnimatePresence mode="wait">
        <m.div key={filter} className="events-results" {...resultsProps}>
          <m.ol className="event-list" variants={listVariants}>
            {visible.map((event, index) => <EventCard key={event.id} event={event} index={index} />)}
          </m.ol>
        </m.div>
      </AnimatePresence>
    </section>
  )
}
