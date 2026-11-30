import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'
import { useSiteCopy } from '../i18n/I18nContext'
import { Reveal, ScrollCue } from './Reveal'

export function Hero() {
  const { t, role } = useSiteCopy()

  return (
    <section className="hero section-wrap" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><span>{t('heroEyebrow')}</span></p>
        <h1 id="hero-title">
          <span>{t('heroTitleA')}</span>
          <span className="gradient-text">{t('heroTitleB')}</span>
        </h1>
        <p className="hero-intro">{t('heroIntro')}</p>
        <p className="hero-role mono">{role}</p>
        <div className="hero-actions">
          <a className="button-primary" href="#work">{t('exploreWork')}<ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="text-link" href={site.github} target="_blank" rel="noreferrer noopener">{t('githubLabel')} <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
        <div className="hero-meta"><span className="mono">01 / 04</span><span className="meta-rule" aria-hidden="true" /><span className="mono">{t('heroMeta')}</span></div>
      </div>

      <Reveal className="hero-art" >
        <div className="art-orbit orbit-one" aria-hidden="true" />
        <div className="art-orbit orbit-two" aria-hidden="true" />
        <div className="art-orbit orbit-three" aria-hidden="true" />
        <div className="art-core" aria-hidden="true"><span>{'{'}</span><strong>S</strong><span>{'}'}</span></div>
        <span className="art-chip chip-one" aria-hidden="true">&lt;build /&gt;</span>
        <span className="art-chip chip-two" aria-hidden="true">const ideas = true;</span>
        <span className="art-index mono" aria-hidden="true">FIG. 01 — SOFTWARE / HUMAN</span>
      </Reveal>

      <a className="scroll-hint mono" href="#about"><ScrollCue /><span>{t('scrollHint')}</span></a>
    </section>
  )
}
