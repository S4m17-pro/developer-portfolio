import { EditableCopy, EditableRaw, EditableText } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import { useI18n } from '../i18n/I18nContext'
import { AnimatedText } from './Motion'
import { Reveal } from './Reveal'

export function About() {
  const { t } = useI18n()
  const { content, update } = useContent()
  const site = content.site

  return (
    <section className="section-wrap about-section" id="about" aria-labelledby="about-title">
      <Reveal>
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /><EditableCopy k="aboutLabel" /></p>
        <div className="about-grid">
          <h2 id="about-title"><AnimatedText text={t('aboutTitleA')} inView editableKey="aboutTitleA" /><AnimatedText text={t('aboutTitleB')} className="muted-title" inView editableKey="aboutTitleB" /></h2>
          <div className="about-copy">
            <p><EditableCopy k="aboutText" multiline /></p>
            <p className="about-note"><span aria-hidden="true">✳</span><EditableCopy k="aboutNote" multiline /></p>
          </div>
        </div>

        <div className="toolbox">
          <p className="mono toolbox-label"><EditableCopy k="toolboxLabel" /></p>
          <div className="toolbox-groups">
            {site.technologyGroups.map((group, index) => (
              <div key={group.label.en} className="toolbox-group">
                <h3 className="mono">
                  <EditableText
                    value={group.label}
                    label="Grupo de tecnologías"
                    onChange={(label) => update((draft) => { draft.site.technologyGroups[index].label = label })}
                  />
                </h3>
                <ul>
                  {group.items.map((item, itemIndex) => (
                    <li key={`${item}-${itemIndex}`}>
                      <EditableRaw
                        value={item}
                        label="Tecnología"
                        onChange={(next) => update((draft) => {
                          draft.site.technologyGroups[index].items[itemIndex] = next
                        })}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
