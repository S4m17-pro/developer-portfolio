import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import type { TranslationKey } from '../i18n/translations'

const sections: { id: string; key: TranslationKey }[] = [
  { id: 'home', key: 'navHome' },
  { id: 'about', key: 'navAbout' },
  { id: 'work', key: 'navWork' },
  { id: 'events', key: 'navEvents' },
  { id: 'roles', key: 'navRoles' },
  { id: 'contact', key: 'navContact' },
]

export function SectionRail() {
  const { t } = useI18n()
  const [active, setActive] = useState(sections[0].id)
  const [revealing, setRevealing] = useState(true)
  const revealTimer = useRef<number | undefined>(undefined)

  const reveal = useCallback(() => {
    setRevealing(true)
    window.clearTimeout(revealTimer.current)
    revealTimer.current = window.setTimeout(() => setRevealing(false), 2200)
  }, [])

  useEffect(() => {
    const nodes = sections
      .map(({ id }) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null)

    if (nodes.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const next = visible[0]?.target.id
        if (next) setActive(next)
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    reveal()
    return () => window.clearTimeout(revealTimer.current)
  }, [active, reveal])

  return (
    <nav
      className={`section-rail ${revealing ? 'is-revealing' : ''}`.trim()}
      aria-label={t('sectionNavLabel')}
    >
      {sections.map(({ id, key }) => {
        const current = active === id
        return (
          <a
            key={id}
            href={`#${id}`}
            className="section-rail-link"
            aria-label={t(key)}
            aria-current={current ? 'location' : undefined}
            onClick={() => reveal()}
          >
            <span className="section-rail-label" aria-hidden="true">{t(key)}</span>
            <span className="section-rail-dot" aria-hidden="true" />
          </a>
        )
      })}
    </nav>
  )
}
