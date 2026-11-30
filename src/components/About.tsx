import { site } from '../data/site'
import { useI18n } from '../i18n/I18nContext'
import { AnimatedText } from './Motion'
import { Reveal } from './Reveal'

export function About() {
  const { lang, t } = useI18n()

  return (
    <section className="section-wrap about-section" id="about" aria-labelledby="about-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><span>{t('aboutLabel')}</span></p>
        <div className="about-grid">
          <h2 id="about-title"><AnimatedText text={t('aboutTitleA')} inView /><AnimatedText text={t('aboutTitleB')} className="muted-title" inView /></h2>
          <div className="about-copy">
            <p>{t('aboutText')}</p>
            <p className="about-note"><span aria-hidden="true">✳</span><span>{t('aboutNote')}</span></p>
          </div>
        </div>

        <div className="toolbox">
          <p className="mono toolbox-label">{t('toolboxLabel')}</p>
          <div className="toolbox-groups">
            {site.technologyGroups.map((group) => (
              <div key={group.label.en} className="toolbox-group">
                <h3 className="mono">{group.label[lang]}</h3>
                <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
