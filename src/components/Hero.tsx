import { ArrowUpRight } from 'lucide-react'
import { m, useReducedMotion, type Variants } from 'framer-motion'
import { EditableCopy, EditableText } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { mediaSrcSet, mediaUrl } from '../lib/cloudinary'
import { useSiteCopy } from '../i18n/I18nContext'
import { AnimatedText, fadeUp, useIsMobile } from './Motion'
import { Reveal, ScrollCue } from './Reveal'
import { Skeleton, useImageLoad } from './Skeleton'
import { Typewriter } from './Typewriter'

const copyVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}

export function Hero() {
  const { t, role, lang } = useSiteCopy()
  const { content, admin, editing, update } = useContent()
  const site = content.site
  const heroPhotoUrl = site.heroPhoto.kind === 'image' ? mediaUrl(site.heroPhoto.src) : ''
  const reduceMotion = useReducedMotion()
  const isMobile = useIsMobile()
  const photo = useImageLoad(heroPhotoUrl)

  return (
    <section className="hero section-wrap" id="home" aria-labelledby="hero-title">
      <m.div className="hero-copy" variants={copyVariants} initial="hidden" animate="show">
        <m.p className="eyebrow" variants={fadeUp}>
          <span className="eyebrow-line" aria-hidden="true" /><EditableCopy k="heroEyebrow" />
        </m.p>
        <h1 id="hero-title">
          <AnimatedText text={t('heroTitleA')} delay={0.08} editableKey="heroTitleA" />
          <AnimatedText text={t('heroTitleB')} className="gradient-text" delay={0.2} editableKey="heroTitleB" />
        </h1>
        <m.p className="hero-intro" variants={fadeUp}><EditableCopy k="heroIntro" multiline /></m.p>
        <m.div className="hero-role mono" variants={fadeUp}>
          {admin && editing ? (
            <EditableText
              value={site.role}
              label="Rol profesional"
              onChange={(next) => update((draft) => { draft.site.role = next })}
            />
          ) : (
            <Typewriter
              key={lang}
              words={[role, t('heroTyping2'), t('heroTyping3')]}
              speed={isMobile ? 80 : 55}
              pause={isMobile ? 1800 : 1300}
            />
          )}
        </m.div>
        <m.div className="hero-actions" variants={fadeUp}>
          <a className="button-primary" href="#work">{t('exploreWork')}<ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="text-link" href={site.github} target="_blank" rel="noreferrer noopener">{t('githubLabel')} <ArrowUpRight size={14} aria-hidden="true" /></a>
        </m.div>
        <m.div className="hero-meta" variants={fadeUp}>
          <span className="mono">01 / 04</span><span className="meta-rule" aria-hidden="true" /><EditableCopy k="heroMeta" className="mono" />
        </m.div>
      </m.div>

      <Reveal className={`hero-art ${heroPhotoUrl ? 'has-photo' : ''}`}>
        <div className="art-orbit orbit-one" aria-hidden="true" />
        <div className="art-orbit orbit-two" aria-hidden="true" />
        <div className="art-orbit orbit-three" aria-hidden="true" />

        {heroPhotoUrl ? (
          <>
            {!photo.loaded && <Skeleton className="hero-photo-skeleton" />}
            <img
              ref={photo.ref}
              className={`hero-photo ${photo.loaded ? 'is-loaded' : ''}`.trim()}
              src={heroPhotoUrl}
              srcSet={mediaSrcSet(site.heroPhoto.src)}
              sizes="(max-width: 900px) 80vw, 460px"
              alt={site.heroPhoto.alt[lang]}
              decoding="async"
              loading="eager"
              fetchPriority="high"
              onLoad={photo.onLoad}
              onError={photo.onError}
            />
          </>
        ) : (
          <>
            <div className="art-core" aria-hidden="true"><span>{'{'}</span><strong>S</strong><span>{'}'}</span></div>
            <span className="hero-photo-caption mono" aria-hidden="true">{t('mediaPlaceholder')} · {t('heroPhotoLabel')}</span>
          </>
        )}

        <span className="art-chip chip-one" aria-hidden="true">&lt;build /&gt;</span>
        <span className="art-chip chip-two" aria-hidden="true">const ideas = true;</span>
        <span className="art-index mono" aria-hidden="true">FIG. 01 — SOFTWARE / HUMAN</span>
      </Reveal>

      {!reduceMotion && (
        <a className="scroll-hint mono" href="#about"><ScrollCue /><span>{t('scrollHint')}</span></a>
      )}
    </section>
  )
}
