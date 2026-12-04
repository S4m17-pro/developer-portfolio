import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type {
  EventKind,
  Localized,
  LocalizedList,
  PortfolioEvent,
  PortfolioRole,
  Project,
  ProjectCategory,
  ProjectMedia,
  ProjectOrigin,
} from '../data/types'
import { useContent } from '../content/ContentContext'

const workerUrl = import.meta.env.VITE_ADMIN_WORKER_URL?.replace(/\/$/, '')

type SectionId = 'projects' | 'events' | 'roles' | 'settings' | 'texts'

const projectCategories: ProjectCategory[] = ['featured', 'contribution', 'academic']
const projectOrigins: ProjectOrigin[] = [
  'team',
  'collaboration',
  'academic',
  'hackathon',
  'personal',
  'unconfirmed',
]
const accents: Project['accent'][] = ['lime', 'cyan', 'violet']
const mediaKinds: ProjectMedia['kind'][] = ['image', 'video', 'placeholder']
const heroPhotoKinds: ProjectMedia['kind'][] = ['image', 'placeholder']
const eventKinds: EventKind[] = ['hackathon', 'conference', 'bootcamp', 'workshop', 'course']

const categoryLabels: Record<ProjectCategory, string> = {
  featured: 'Destacado',
  contribution: 'Colaboración',
  academic: 'Académico',
}

const originLabels: Record<ProjectOrigin, string> = {
  team: 'Equipo',
  collaboration: 'Colaboración',
  academic: 'Académico',
  hackathon: 'Hackathon',
  personal: 'Personal',
  unconfirmed: 'Por confirmar',
}

const eventKindLabels: Record<EventKind, string> = {
  hackathon: 'Hackathon',
  conference: 'Conferencia',
  bootcamp: 'Bootcamp',
  workshop: 'Taller',
  course: 'Curso',
}

const translationGroups: { title: string; keys: string[] }[] = [
  {
    title: 'SEO y título',
    keys: ['documentTitle', 'documentDescription', 'ogTitle', 'ogDescription', 'ogLocale'],
  },
  {
    title: 'Navegación y accesibilidad',
    keys: [
      'skipLink',
      'brandAria',
      'navLabel',
      'navHome',
      'navAbout',
      'navWork',
      'navEvents',
      'navRoles',
      'navContact',
      'sectionNavLabel',
      'openMenu',
      'closeMenu',
      'languageLabel',
      'switchToEnglish',
      'switchToSpanish',
    ],
  },
  {
    title: 'Hero',
    keys: [
      'heroEyebrow',
      'heroTitleA',
      'heroTitleB',
      'heroIntro',
      'exploreWork',
      'heroTyping2',
      'heroTyping3',
      'heroMeta',
      'scrollHint',
      'heroArtLabel',
      'heroPhotoLabel',
      'githubLabel',
    ],
  },
  {
    title: 'Sobre mí y proyectos',
    keys: [
      'aboutLabel',
      'aboutTitleA',
      'aboutTitleB',
      'aboutText',
      'aboutNote',
      'toolboxLabel',
      'workLabel',
      'workTitleA',
      'workTitleB',
      'workIntro',
      'filterLabel',
      'filterAll',
      'filterFeatured',
      'filterContribution',
      'filterAcademic',
      'featuredHeading',
      'otherHeading',
      'emptyState',
      'scopeLabel',
      'noteLabel',
      'footnote',
      'mediaPlaceholder',
      'mediaPlaceholderHint',
      'videoFallback',
      'videoLink',
    ],
  },
  {
    title: 'Eventos',
    keys: [
      'eventsLabel',
      'eventsTitleA',
      'eventsTitleB',
      'eventsIntro',
      'eventFilterLabel',
      'eventFilterAll',
      'eventFilterHackathon',
      'eventFilterConference',
      'eventFilterBootcamp',
      'eventFilterWorkshop',
      'eventFilterCourse',
      'eventOrganizerLabel',
      'eventLocationLabel',
      'eventParticipationLabel',
      'learningsLabel',
      'eventEmptyState',
    ],
  },
  {
    title: 'Liderazgo',
    keys: [
      'rolesLabel',
      'rolesTitleA',
      'rolesTitleB',
      'rolesIntro',
      'rolePeriodLabel',
      'roleOrganizationLabel',
      'roleLocationLabel',
      'responsibilitiesLabel',
      'roleEvidenceLabel',
    ],
  },
  {
    title: 'Contacto',
    keys: [
      'contactLabel',
      'contactTitleA',
      'contactTitleB',
      'contactText',
      'contactCta',
      'findMe',
      'emailPending',
      'linkedinPending',
      'cvPending',
      'locationPending',
      'contactPendingNote',
    ],
  },
  {
    title: 'Pie de página',
    keys: ['footerMade', 'footerNote', 'backTop'],
  },
]

const sections: { id: SectionId; label: string }[] = [
  { id: 'projects', label: 'Proyectos' },
  { id: 'events', label: 'Eventos' },
  { id: 'roles', label: 'Liderazgo' },
  { id: 'settings', label: 'Ajustes' },
  { id: 'texts', label: 'Sistema' },
]

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function parseLines(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function createProject(): Project {
  return {
    id: `proyecto-${Date.now()}`,
    title: 'Nuevo proyecto',
    featured: false,
    categories: [],
    origin: 'unconfirmed',
    type: { es: '', en: '' },
    role: { es: '', en: '' },
    summary: { es: '', en: '' },
    tags: [],
    links: [],
    media: { kind: 'placeholder', alt: { es: '', en: '' } },
    accent: 'lime',
  }
}

function createEvent(): PortfolioEvent {
  return {
    id: `evento-${Date.now()}`,
    title: 'Nuevo evento',
    kind: 'hackathon',
    date: { es: '', en: '' },
    organizer: { es: '', en: '' },
    location: { es: '', en: '' },
    participation: { es: '', en: '' },
    summary: { es: '', en: '' },
    learnings: { es: [], en: [] },
    tags: [],
    links: [],
    accent: 'lime',
  }
}

function createRole(): PortfolioRole {
  return {
    id: `rol-${Date.now()}`,
    title: 'Nuevo rol',
    organization: { es: '', en: '' },
    period: { es: '', en: '' },
    location: { es: '', en: '' },
    summary: { es: '', en: '' },
    responsibilities: { es: [], en: [] },
    tags: [],
    links: [],
    media: { kind: 'placeholder', alt: { es: '', en: '' } },
    accent: 'lime',
  }
}

type FieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  multiline?: boolean
}

function Field({ label, value, onChange, placeholder, hint, multiline }: FieldProps) {
  const id = useId()
  return (
    <div className="admin-field">
      <label className="admin-label" htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint && <small>{hint}</small>}
    </div>
  )
}

type SelectFieldProps<T extends string> = {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
  format?: (value: T) => string
}

function SelectField<T extends string>({ label, value, options, onChange, format }: SelectFieldProps<T>) {
  const id = useId()
  return (
    <div className="admin-field">
      <label className="admin-label" htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option} value={option}>{format ? format(option) : option}</option>
        ))}
      </select>
    </div>
  )
}

type LocalizedFieldProps = {
  label: string
  value: Localized
  onChange: (value: Localized) => void
  multiline?: boolean
  hint?: string
}

function LocalizedField({ label, value, onChange, multiline, hint }: LocalizedFieldProps) {
  return (
    <div className="admin-localized">
      <span className="admin-sublabel">{label}</span>
      <div className="admin-grid-2">
        <Field
          label="Español"
          value={value.es}
          multiline={multiline}
          hint={hint}
          onChange={(es) => onChange({ ...value, es })}
        />
        <Field
          label="English"
          value={value.en}
          multiline={multiline}
          onChange={(en) => onChange({ ...value, en })}
        />
      </div>
    </div>
  )
}

type LinesFieldProps = {
  label: string
  items: string[]
  onChange: (items: string[]) => void
  hint?: string
}

function LinesField({ label, items, onChange, hint }: LinesFieldProps) {
  const [text, setText] = useState(items.join('\n'))

  useEffect(() => {
    setText(items.join('\n'))
  }, [items])

  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      <textarea
        value={text}
        rows={3}
        placeholder="Uno por línea"
        onChange={(event) => setText(event.target.value)}
        onBlur={() => onChange(parseLines(text))}
      />
      {hint && <small>{hint}</small>}
    </div>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  const bodyRef = useRef<HTMLDivElement>(null)

  function scrollCard(delta: number) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    bodyRef.current?.scrollBy({ top: delta, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <h3 className="admin-card-title">{title}</h3>
        <div className="admin-card-scroll">
          <button type="button" onClick={() => scrollCard(-160)} aria-label={`Subir en ${title}`}>↑</button>
          <button type="button" onClick={() => scrollCard(160)} aria-label={`Bajar en ${title}`}>↓</button>
        </div>
      </div>
      <div ref={bodyRef} className="admin-card-body">{children}</div>
    </section>
  )
}

type ProjectEditorProps = {
  project: Project
  index: number
  total: number
  onChange: (project: Project) => void
  onMove: (delta: number) => void
  onRemove: () => void
}

function ProjectEditor({ project, index, total, onChange, onMove, onRemove }: ProjectEditorProps) {
  function update(change: (draft: Project) => void) {
    const draft = clone(project)
    change(draft)
    onChange(draft)
  }

  return (
    <details className="admin-card admin-project" open={index === 0}>
      <summary>
        <strong>{project.title || 'Sin título'}</strong>
        <span className="mono">{project.id}</span>
      </summary>
      <div className="admin-card-body">
        <div className="admin-row admin-row-tools">
          <button type="button" disabled={index === 0} onClick={() => onMove(-1)}>↑ Subir</button>
          <button type="button" disabled={index === total - 1} onClick={() => onMove(1)}>↓ Bajar</button>
          <button type="button" className="admin-danger" onClick={onRemove}>Eliminar</button>
        </div>

        <div className="admin-grid-2">
          <Field label="Título" value={project.title} onChange={(title) => update((draft) => { draft.title = title })} />
          <Field label="ID" value={project.id} onChange={(id) => update((draft) => { draft.id = id })} hint="Identificador único; no tiene espacios." />
        </div>

        <label className="admin-check">
          <input
            type="checkbox"
            checked={project.featured}
            onChange={(event) => update((draft) => { draft.featured = event.target.checked })}
          />
          Mostrar como destacado
        </label>

        <div className="admin-field">
          <span className="admin-label">Categorías</span>
          <div className="admin-checks">
            {projectCategories.map((category) => (
              <label className="admin-check" key={category}>
                <input
                  type="checkbox"
                  checked={project.categories.includes(category)}
                  onChange={(event) => update((draft) => {
                    draft.categories = event.target.checked
                      ? [...draft.categories, category]
                      : draft.categories.filter((item) => item !== category)
                  })}
                />
                {categoryLabels[category]}
              </label>
            ))}
          </div>
        </div>

        <SelectField
          label="Origen"
          value={project.origin}
          options={projectOrigins}
          format={(value) => originLabels[value]}
          onChange={(origin) => update((draft) => { draft.origin = origin })}
        />
        <SelectField
          label="Color"
          value={project.accent}
          options={accents}
          onChange={(accent) => update((draft) => { draft.accent = accent })}
        />

        <LocalizedField label="Tipo" value={project.type} onChange={(type) => update((draft) => { draft.type = type })} />
        <LocalizedField label="Rol o alcance" value={project.role} onChange={(role) => update((draft) => { draft.role = role })} />
        <LocalizedField label="Resumen" value={project.summary} multiline onChange={(summary) => update((draft) => { draft.summary = summary })} />

        <LinesField label="Tecnologías / etiquetas" items={project.tags} onChange={(tags) => update((draft) => { draft.tags = tags })} />

        <div className="admin-localized">
          <span className="admin-sublabel">Enlaces</span>
          {project.links.map((link, linkIndex) => (
            <div className="admin-nested" key={linkIndex}>
              <LocalizedField
                label="Texto del enlace"
                value={link.label}
                onChange={(label) => update((draft) => { draft.links[linkIndex].label = label })}
              />
              <Field
                label="URL"
                value={link.url}
                placeholder="https://..."
                onChange={(url) => update((draft) => { draft.links[linkIndex].url = url })}
              />
              <button
                type="button"
                className="admin-danger"
                onClick={() => update((draft) => { draft.links.splice(linkIndex, 1) })}
              >
                Quitar enlace
              </button>
            </div>
          ))}
          <button
            type="button"
            className="admin-secondary"
            onClick={() => update((draft) => { draft.links.push({ label: { es: '', en: '' }, url: '' }) })}
          >
            + Añadir enlace
          </button>
        </div>

        <div className="admin-localized">
          <span className="admin-sublabel">Nota aclaratoria</span>
          {project.note ? (
            <>
              <LocalizedField label="Nota" value={project.note} multiline onChange={(note) => update((draft) => { draft.note = note })} />
              <button type="button" className="admin-secondary" onClick={() => update((draft) => { delete draft.note })}>
                Quitar nota
              </button>
            </>
          ) : (
            <button type="button" className="admin-secondary" onClick={() => update((draft) => { draft.note = { es: '', en: '' } })}>
              + Añadir nota
            </button>
          )}
        </div>

        <div className="admin-localized">
          <span className="admin-sublabel">Imagen o video</span>
          <SelectField
            label="Tipo"
            value={project.media.kind}
            options={mediaKinds}
            format={(value) => value === 'placeholder' ? 'Sin imagen todavía' : value === 'image' ? 'Imagen' : 'Video'}
            onChange={(kind) => update((draft) => { draft.media.kind = kind })}
          />
          {project.media.kind !== 'placeholder' && (
            <>
              <Field
                label="URL del archivo"
                value={project.media.src ?? ''}
                placeholder="URL pública de Cloudinary"
                onChange={(src) => update((draft) => { draft.media.src = src })}
              />
              {project.media.kind === 'video' && (
                <Field
                  label="URL de la portada"
                  value={project.media.poster ?? ''}
                  placeholder="URL pública de Cloudinary"
                  onChange={(poster) => update((draft) => { draft.media.poster = poster })}
                />
              )}
            </>
          )}
          <LocalizedField
            label="Texto alternativo"
            value={project.media.alt}
            multiline
            onChange={(alt) => update((draft) => { draft.media.alt = alt })}
          />
        </div>
      </div>
    </details>
  )
}

function LocalizedListField({
  label,
  value,
  onChange,
}: {
  label: string
  value: LocalizedList
  onChange: (value: LocalizedList) => void
}) {
  return (
    <div className="admin-localized">
      <span className="admin-sublabel">{label}</span>
      <div className="admin-grid-2">
        <LinesField label="Español" items={value.es} hint="Una por línea." onChange={(es) => onChange({ ...value, es })} />
        <LinesField label="English" items={value.en} onChange={(en) => onChange({ ...value, en })} />
      </div>
    </div>
  )
}

type EventEditorProps = {
  event: PortfolioEvent
  index: number
  total: number
  onChange: (event: PortfolioEvent) => void
  onMove: (delta: number) => void
  onRemove: () => void
}

function EventEditor({ event, index, total, onChange, onMove, onRemove }: EventEditorProps) {
  function update(change: (draft: PortfolioEvent) => void) {
    const draft = clone(event)
    change(draft)
    onChange(draft)
  }

  return (
    <details className="admin-card admin-project" open={index === 0}>
      <summary>
        <strong>{event.title || 'Sin título'}</strong>
        <span className="mono">{event.id}</span>
      </summary>
      <div className="admin-card-body">
        <div className="admin-row admin-row-tools">
          <button type="button" disabled={index === 0} onClick={() => onMove(-1)}>↑ Subir</button>
          <button type="button" disabled={index === total - 1} onClick={() => onMove(1)}>↓ Bajar</button>
          <button type="button" className="admin-danger" onClick={onRemove}>Eliminar</button>
        </div>

        <div className="admin-grid-2">
          <Field label="Título" value={event.title} onChange={(title) => update((draft) => { draft.title = title })} />
          <Field label="ID" value={event.id} onChange={(id) => update((draft) => { draft.id = id })} hint="Identificador único; no tiene espacios." />
        </div>

        <SelectField
          label="Tipo de evento"
          value={event.kind}
          options={eventKinds}
          format={(value) => eventKindLabels[value]}
          onChange={(kind) => update((draft) => { draft.kind = kind })}
        />
        <SelectField
          label="Color"
          value={event.accent}
          options={accents}
          onChange={(accent) => update((draft) => { draft.accent = accent })}
        />

        <LocalizedField label="Fecha" value={event.date} onChange={(date) => update((draft) => { draft.date = date })} />
        <LocalizedField label="Participación" value={event.participation} onChange={(participation) => update((draft) => { draft.participation = participation })} />
        <LocalizedField label="Organiza" value={event.organizer} onChange={(organizer) => update((draft) => { draft.organizer = organizer })} />
        <LocalizedField label="Lugar" value={event.location} onChange={(location) => update((draft) => { draft.location = location })} />
        <LocalizedField label="Resumen" value={event.summary} multiline onChange={(summary) => update((draft) => { draft.summary = summary })} />

        <LocalizedListField
          label="Aprendizajes"
          value={event.learnings}
          onChange={(learnings) => update((draft) => { draft.learnings = learnings })}
        />
        <LinesField label="Etiquetas" items={event.tags} onChange={(tags) => update((draft) => { draft.tags = tags })} />

        <div className="admin-localized">
          <span className="admin-sublabel">Enlaces</span>
          {event.links.map((link, linkIndex) => (
            <div className="admin-nested" key={linkIndex}>
              <LocalizedField
                label="Texto del enlace"
                value={link.label}
                onChange={(label) => update((draft) => { draft.links[linkIndex].label = label })}
              />
              <Field
                label="URL"
                value={link.url}
                placeholder="https://..."
                onChange={(url) => update((draft) => { draft.links[linkIndex].url = url })}
              />
              <button
                type="button"
                className="admin-danger"
                onClick={() => update((draft) => { draft.links.splice(linkIndex, 1) })}
              >
                Quitar enlace
              </button>
            </div>
          ))}
          <button
            type="button"
            className="admin-secondary"
            onClick={() => update((draft) => { draft.links.push({ label: { es: '', en: '' }, url: '' }) })}
          >
            + Añadir enlace
          </button>
        </div>
      </div>
    </details>
  )
}

type RoleEditorProps = {
  role: PortfolioRole
  index: number
  total: number
  onChange: (role: PortfolioRole) => void
  onMove: (delta: number) => void
  onRemove: () => void
}

function RoleEditor({ role, index, total, onChange, onMove, onRemove }: RoleEditorProps) {
  function update(change: (draft: PortfolioRole) => void) {
    const draft = clone(role)
    change(draft)
    onChange(draft)
  }

  return (
    <details className="admin-card admin-project" open={index === 0}>
      <summary>
        <strong>{role.title || 'Sin título'}</strong>
        <span className="mono">{role.id}</span>
      </summary>
      <div className="admin-card-body">
        <div className="admin-row admin-row-tools">
          <button type="button" disabled={index === 0} onClick={() => onMove(-1)}>↑ Subir</button>
          <button type="button" disabled={index === total - 1} onClick={() => onMove(1)}>↓ Bajar</button>
          <button type="button" className="admin-danger" onClick={onRemove}>Eliminar</button>
        </div>

        <div className="admin-grid-2">
          <Field label="Título" value={role.title} onChange={(title) => update((draft) => { draft.title = title })} />
          <Field label="ID" value={role.id} onChange={(id) => update((draft) => { draft.id = id })} hint="Identificador único; no tiene espacios." />
        </div>

        <SelectField
          label="Color"
          value={role.accent}
          options={accents}
          onChange={(accent) => update((draft) => { draft.accent = accent })}
        />

        <LocalizedField label="Organización" value={role.organization} onChange={(organization) => update((draft) => { draft.organization = organization })} />
        <LocalizedField label="Periodo" value={role.period} onChange={(period) => update((draft) => { draft.period = period })} />
        <LocalizedField label="Lugar" value={role.location} onChange={(location) => update((draft) => { draft.location = location })} />
        <LocalizedField label="Resumen" value={role.summary} multiline onChange={(summary) => update((draft) => { draft.summary = summary })} />

        <LocalizedListField
          label="Responsabilidades"
          value={role.responsibilities}
          onChange={(responsibilities) => update((draft) => { draft.responsibilities = responsibilities })}
        />
        <LinesField label="Etiquetas" items={role.tags} onChange={(tags) => update((draft) => { draft.tags = tags })} />

        <div className="admin-localized">
          <span className="admin-sublabel">Enlaces</span>
          {role.links.map((link, linkIndex) => (
            <div className="admin-nested" key={linkIndex}>
              <LocalizedField
                label="Texto del enlace"
                value={link.label}
                onChange={(label) => update((draft) => { draft.links[linkIndex].label = label })}
              />
              <Field
                label="URL"
                value={link.url}
                placeholder="https://..."
                onChange={(url) => update((draft) => { draft.links[linkIndex].url = url })}
              />
              <button
                type="button"
                className="admin-danger"
                onClick={() => update((draft) => { draft.links.splice(linkIndex, 1) })}
              >
                Quitar enlace
              </button>
            </div>
          ))}
          <button
            type="button"
            className="admin-secondary"
            onClick={() => update((draft) => { draft.links.push({ label: { es: '', en: '' }, url: '' }) })}
          >
            + Añadir enlace
          </button>
        </div>

        <div className="admin-localized">
          <span className="admin-sublabel">Imagen o video</span>
          <SelectField
            label="Tipo"
            value={role.media.kind}
            options={mediaKinds}
            format={(value) => value === 'placeholder' ? 'Sin imagen todavía' : value === 'image' ? 'Imagen' : 'Video'}
            onChange={(kind) => update((draft) => { draft.media.kind = kind })}
          />
          {role.media.kind !== 'placeholder' && (
            <>
              <Field
                label="URL del archivo"
                value={role.media.src ?? ''}
                placeholder="URL pública de Cloudinary"
                onChange={(src) => update((draft) => { draft.media.src = src })}
              />
              {role.media.kind === 'video' && (
                <Field
                  label="URL de la portada"
                  value={role.media.poster ?? ''}
                  placeholder="URL pública de Cloudinary"
                  onChange={(poster) => update((draft) => { draft.media.poster = poster })}
                />
              )}
            </>
          )}
          <LocalizedField
            label="Texto alternativo"
            value={role.media.alt}
            multiline
            onChange={(alt) => update((draft) => { draft.media.alt = alt })}
          />
        </div>
      </div>
    </details>
  )
}

export function AdminEditor() {
  const { content, update, dirty, busy, status, login, needsLogin, save, discard, logout, reload, setDrawerOpen } = useContent()
  const [section, setSection] = useState<SectionId>('projects')
  const [translationQuery, setTranslationQuery] = useState('')
  const { translations, site } = content

  const visibleTranslationKeys = useMemo(() => {
    const query = translationQuery.trim().toLowerCase()
    const keys = Object.keys(translations.es)
    if (!query) return keys
    return keys.filter((key) => {
      const es = translations.es[key] ?? ''
      const en = translations.en[key] ?? ''
      return key.toLowerCase().includes(query) || es.toLowerCase().includes(query) || en.toLowerCase().includes(query)
    })
  }, [translations, translationQuery])

  return (
    <aside className="admin-panel admin-drawer" aria-label="Panel avanzado de contenido">
      <div className="admin-head">
        <div>
          <p className="admin-kicker mono">ADMIN · AVANZADO</p>
          <h2>Estructura y colecciones</h2>
        </div>
        <button
          type="button"
          className="admin-close"
          aria-label="Cerrar panel avanzado"
          onClick={() => setDrawerOpen(false)}
        >
          ×
        </button>
      </div>

      <p className={`admin-status ${status.kind}`} role="status" aria-live="polite">
        {status.message}
      </p>

      {needsLogin || !login ? (
        <div className="admin-empty">
          <p>El editor usa OAuth de GitHub. Solo la cuenta autorizada puede guardar cambios en <code>main</code>.</p>
          {workerUrl && status.kind !== 'loading' && (
            <a className="admin-button" href={`${workerUrl}/auth`}>Entrar con GitHub</a>
          )}
        </div>
      ) : (
        <>
          <div className="admin-meta mono">
            <span>SESIÓN: {login}</span>
            <div className="admin-meta-actions">
              <button type="button" onClick={() => void reload()}>Recargar</button>
              <button type="button" onClick={() => void logout()}>Cerrar sesión</button>
            </div>
          </div>

          <nav className="admin-tabs" aria-label="Secciones del editor avanzado">
            {sections.map((item) => (
              <button
                key={item.id}
                type="button"
                className={section === item.id ? 'admin-tab active' : 'admin-tab'}
                aria-pressed={section === item.id}
                onClick={() => setSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {dirty && <p className="admin-dirty">Tienes cambios sin publicar.</p>}

          <div className="admin-body">
            {section === 'projects' && (
              <>
                <div className="admin-row admin-row-tools">
                  <button type="button" className="admin-secondary" onClick={() => update((draft) => { draft.projects.push(createProject()) })}>
                    + Añadir proyecto
                  </button>
                </div>
                {content.projects.map((project, index) => (
                  <ProjectEditor
                    key={`${project.id}-${index}`}
                    project={project}
                    index={index}
                    total={content.projects.length}
                    onChange={(next) => update((draft) => { draft.projects[index] = next })}
                    onMove={(delta) => update((draft) => {
                      const target = index + delta
                      if (target < 0 || target >= draft.projects.length) return
                      const [moved] = draft.projects.splice(index, 1)
                      if (moved) draft.projects.splice(target, 0, moved)
                    })}
                    onRemove={() => update((draft) => { draft.projects.splice(index, 1) })}
                  />
                ))}
                {content.projects.length === 0 && <p className="admin-note">No hay proyectos. Añade el primero.</p>}
              </>
            )}

            {section === 'events' && (
              <>
                <div className="admin-row admin-row-tools">
                  <button type="button" className="admin-secondary" onClick={() => update((draft) => { draft.events.push(createEvent()) })}>
                    + Añadir evento
                  </button>
                </div>
                {content.events.map((event, index) => (
                  <EventEditor
                    key={`${event.id}-${index}`}
                    event={event}
                    index={index}
                    total={content.events.length}
                    onChange={(next) => update((draft) => { draft.events[index] = next })}
                    onMove={(delta) => update((draft) => {
                      const target = index + delta
                      if (target < 0 || target >= draft.events.length) return
                      const [moved] = draft.events.splice(index, 1)
                      if (moved) draft.events.splice(target, 0, moved)
                    })}
                    onRemove={() => update((draft) => { draft.events.splice(index, 1) })}
                  />
                ))}
                {content.events.length === 0 && <p className="admin-note">No hay eventos. Añade el primero.</p>}
              </>
            )}

            {section === 'roles' && (
              <>
                <div className="admin-row admin-row-tools">
                  <button type="button" className="admin-secondary" onClick={() => update((draft) => { draft.roles.push(createRole()) })}>
                    + Añadir rol
                  </button>
                </div>
                {content.roles.map((role, index) => (
                  <RoleEditor
                    key={`${role.id}-${index}`}
                    role={role}
                    index={index}
                    total={content.roles.length}
                    onChange={(next) => update((draft) => { draft.roles[index] = next })}
                    onMove={(delta) => update((draft) => {
                      const target = index + delta
                      if (target < 0 || target >= draft.roles.length) return
                      const [moved] = draft.roles.splice(index, 1)
                      if (moved) draft.roles.splice(target, 0, moved)
                    })}
                    onRemove={() => update((draft) => { draft.roles.splice(index, 1) })}
                  />
                ))}
                {content.roles.length === 0 && <p className="admin-note">No hay roles. Añade el primero.</p>}
              </>
            )}

            {section === 'settings' && (
              <>
                <SectionCard title="Conexiones y símbolos">
                  <Field
                    label="GitHub"
                    value={site.github}
                    placeholder="https://github.com/tu-usuario"
                    onChange={(github) => update((draft) => { draft.site.github = github })}
                  />
                  <Field
                    label="Nombre de la nube de Cloudinary"
                    value={site.cloudinary.cloudName}
                    placeholder="solo el nombre público"
                    hint="No pegues API secrets ni claves privadas aquí."
                    onChange={(cloudName) => update((draft) => { draft.site.cloudinary.cloudName = cloudName })}
                  />
                  <div className="admin-grid-2">
                    <Field label="Símbolo" value={site.brandMark} onChange={(brandMark) => update((draft) => { draft.site.brandMark = brandMark })} />
                    <Field label="Nombre visible" value={site.displayName} onChange={(displayName) => update((draft) => { draft.site.displayName = displayName })} />
                  </div>
                </SectionCard>

                <SectionCard title="Perfil y contacto">
                  <LocalizedField
                    label="Rol profesional"
                    value={site.role}
                    onChange={(role) => update((draft) => { draft.site.role = role })}
                  />
                  <Field
                    label="Correo electrónico"
                    value={site.contact.email}
                    placeholder="nombre@correo.com"
                    onChange={(email) => update((draft) => { draft.site.contact.email = email })}
                  />
                  <Field
                    label="LinkedIn"
                    value={site.contact.linkedin}
                    placeholder="https://www.linkedin.com/in/..."
                    onChange={(linkedin) => update((draft) => { draft.site.contact.linkedin = linkedin })}
                  />
                  <Field
                    label="Hoja de vida (CV)"
                    value={site.contact.cv}
                    placeholder="URL pública del CV"
                    onChange={(cv) => update((draft) => { draft.site.contact.cv = cv })}
                  />
                  <Field
                    label="Ubicación"
                    value={site.contact.location}
                    onChange={(location) => update((draft) => { draft.site.contact.location = location })}
                  />
                  <div className="admin-grid-2">
                    <Field label="Marca" value={site.brand} onChange={(brand) => update((draft) => { draft.site.brand = brand })} />
                    <Field label="Sufijo de marca" value={site.brandSuffix} onChange={(brandSuffix) => update((draft) => { draft.site.brandSuffix = brandSuffix })} />
                  </div>
                </SectionCard>

                <SectionCard title="Tecnologías">
                  {site.technologyGroups.map((group, index) => (
                    <div className="admin-nested" key={`${group.label.en}-${index}`}>
                      <LocalizedField
                        label={`Grupo ${index + 1}`}
                        value={group.label}
                        onChange={(label) => update((draft) => { draft.site.technologyGroups[index].label = label })}
                      />
                      <LinesField
                        label="Elementos"
                        items={group.items}
                        onChange={(items) => update((draft) => { draft.site.technologyGroups[index].items = items })}
                      />
                      <button
                        type="button"
                        className="admin-danger"
                        onClick={() => update((draft) => { draft.site.technologyGroups.splice(index, 1) })}
                      >
                        Quitar grupo
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="admin-secondary"
                    onClick={() => update((draft) => {
                      draft.site.technologyGroups.push({ label: { es: '', en: '' }, items: [] })
                    })}
                  >
                    + Añadir grupo
                  </button>
                </SectionCard>

                <SectionCard title="Disponibilidad">
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={site.availability !== null}
                      onChange={(event) => update((draft) => {
                        draft.site.availability = event.target.checked ? { es: '', en: '' } : null
                      })}
                    />
                    Mostrar estado de disponibilidad
                  </label>
                  {site.availability && (
                    <LocalizedField
                      label="Texto de disponibilidad"
                      value={site.availability}
                      onChange={(availability) => update((draft) => { draft.site.availability = availability })}
                    />
                  )}
                </SectionCard>

                <SectionCard title="Foto del hero">
                  <SelectField
                    label="Tipo"
                    value={site.heroPhoto.kind}
                    options={heroPhotoKinds}
                    format={(value) => value === 'placeholder' ? 'Sin foto todavía' : 'Imagen'}
                    onChange={(kind) => update((draft) => { draft.site.heroPhoto.kind = kind })}
                  />
                  {site.heroPhoto.kind === 'image' && (
                    <Field
                      label="URL de la foto"
                      value={site.heroPhoto.src ?? ''}
                      placeholder="URL pública de la imagen"
                      onChange={(src) => update((draft) => { draft.site.heroPhoto.src = src })}
                    />
                  )}
                  <LocalizedField
                    label="Texto alternativo"
                    value={site.heroPhoto.alt}
                    multiline
                    onChange={(alt) => update((draft) => { draft.site.heroPhoto.alt = alt })}
                  />
                </SectionCard>
              </>
            )}

            {section === 'texts' && (
              <>
                <Field
                  label="Buscar texto"
                  value={translationQuery}
                  placeholder="Escribe una palabra o una clave"
                  onChange={setTranslationQuery}
                />
                <p className="admin-note">
                  Aquí viven los textos que no se ven en la página (SEO, accesibilidad y estados). El copy visible se edita haciendo clic sobre él.
                </p>
                {translationGroups.map((group) => {
                  const keys = group.keys.filter((key) => visibleTranslationKeys.includes(key))
                  if (keys.length === 0) return null
                  return (
                    <details className="admin-card admin-translation-group" key={group.title} open={Boolean(translationQuery)}>
                      <summary>
                        <strong>{group.title}</strong>
                        <span className="mono">{keys.length}</span>
                      </summary>
                      <div className="admin-card-body">
                        {keys.map((key) => (
                          <div className="admin-translation" key={key}>
                            <code>{key}</code>
                            <div className="admin-grid-2">
                              <Field
                                label="Español"
                                value={translations.es[key] ?? ''}
                                multiline
                                onChange={(value) => update((draft) => {
                                  draft.translations.es[key] = value
                                })}
                              />
                              <Field
                                label="English"
                                value={translations.en[key] ?? ''}
                                multiline
                                onChange={(value) => update((draft) => {
                                  draft.translations.en[key] = value
                                })}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  )
                })}
              </>
            )}
          </div>

          <div className="admin-actions">
            <button type="button" className="admin-secondary" disabled={!dirty || busy} onClick={discard}>
              Descartar cambios
            </button>
            <button type="button" className="admin-button" disabled={!dirty || busy} onClick={() => void save()}>
              {busy ? 'Publicando…' : 'Guardar en GitHub'}
            </button>
          </div>
          <p className="admin-hint">Los cambios se publican como un commit directo en <code>main</code>.</p>
        </>
      )}
    </aside>
  )
}
