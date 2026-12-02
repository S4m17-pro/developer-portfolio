import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type {
  EventKind,
  Localized,
  LocalizedList,
  PortfolioContent,
  PortfolioEvent,
  PortfolioRole,
  Project,
  ProjectCategory,
  ProjectMedia,
  ProjectOrigin,
} from '../data/types'
import { AdminFormSkeleton } from '../components/Skeleton'

const workerUrl = import.meta.env.VITE_ADMIN_WORKER_URL?.replace(/\/$/, '')
const homeUrl = import.meta.env.BASE_URL || '/'
const sessionStorageKey = 'portfolio_admin_session'

let sessionToken = ''

function readSessionFromHash(): string {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const token = params.get('session')
  if (!token) return ''
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  return token
}

function persistSessionToken(token: string) {
  sessionToken = token
  try {
    window.sessionStorage.setItem(sessionStorageKey, token)
  } catch {}
}

function clearSessionToken() {
  sessionToken = ''
  try {
    window.sessionStorage.removeItem(sessionStorageKey)
  } catch {}
}

function loadSessionToken(): string {
  if (typeof window === 'undefined') return ''
  const fromHash = readSessionFromHash()
  if (fromHash) {
    persistSessionToken(fromHash)
    return fromHash
  }
  try {
    return window.sessionStorage.getItem(sessionStorageKey) ?? ''
  } catch {
    return ''
  }
}

sessionToken = loadSessionToken()

type SectionId = 'site' | 'projects' | 'events' | 'roles' | 'translations'
type Status = { kind: 'idle' | 'loading' | 'success' | 'error'; message: string }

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
    title: 'Navegación e idioma',
    keys: [
      'skipLink',
      'brandAria',
      'navLabel',
      'navAbout',
      'navWork',
      'navEvents',
      'navContact',
      'openMenu',
      'closeMenu',
      'languageLabel',
      'switchToEnglish',
      'switchToSpanish',
    ],
  },
  {
    title: 'Inicio',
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
    title: 'Sobre mí y tecnologías',
    keys: ['aboutLabel', 'aboutTitleA', 'aboutTitleB', 'aboutText', 'aboutNote', 'toolboxLabel'],
  },
  {
    title: 'Proyectos',
    keys: [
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
      'mediaPlaceholder',
      'mediaPlaceholderHint',
      'videoFallback',
      'videoLink',
      'noteLabel',
      'footnote',
    ],
  },
  {
    title: 'Eventos y aprendizaje',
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
      'navRoles',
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
  { id: 'site', label: 'Perfil' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'events', label: 'Eventos' },
  { id: 'roles', label: 'Liderazgo' },
  { id: 'translations', label: 'Textos' },
]

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error inesperado'
}

function parseLines(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!workerUrl) throw new Error('Falta VITE_ADMIN_WORKER_URL')

  const headers = new Headers(init?.headers)
  if (init?.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (sessionToken) headers.set('Authorization', `Bearer ${sessionToken}`)

  const response = await fetch(`${workerUrl}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })
  if (response.status === 401) {
    clearSessionToken()
  }
  const payload = await response.json().catch(() => null) as { error?: string } | null
  if (!response.ok) throw new Error(payload?.error ?? `Petición fallida (${response.status})`)
  return payload as unknown as T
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
  const [content, setContent] = useState<PortfolioContent | null>(null)
  const [savedContent, setSavedContent] = useState('')
  const [section, setSection] = useState<SectionId>('site')
  const [status, setStatus] = useState<Status>({ kind: 'loading', message: 'Conectando…' })
  const [login, setLogin] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [translationQuery, setTranslationQuery] = useState('')

  const dirty = content !== null && JSON.stringify(content) !== savedContent

  function mutate(change: (draft: PortfolioContent) => void) {
    setContent((previous) => {
      if (!previous) return previous
      const draft = clone(previous)
      change(draft)
      return draft
    })
  }

  const load = useCallback(async () => {
    if (!workerUrl) {
      setStatus({ kind: 'error', message: 'Configura VITE_ADMIN_WORKER_URL para usar el editor.' })
      return
    }

    setStatus({ kind: 'loading', message: 'Comprobando sesión…' })
    try {
      const session = await api<{ authenticated: boolean; login: string | null }>('/api/session')
      if (!session.authenticated) {
        clearSessionToken()
        setStatus({ kind: 'error', message: 'Inicia sesión con GitHub para editar el contenido.' })
        return
      }

      const next = await api<PortfolioContent>('/api/config')
      setContent(next)
      setSavedContent(JSON.stringify(next))
      setLogin(session.login)
      setStatus({ kind: 'success', message: `Sesión activa como ${session.login ?? 'GitHub'}.` })
    } catch (error) {
      setStatus({ kind: 'error', message: errorMessage(error) })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function reload() {
    if (dirty && !window.confirm('Tienes cambios sin publicar. ¿Descartarlos y recargar?')) return
    void load()
  }

  function discard() {
    setContent(JSON.parse(savedContent) as PortfolioContent)
    setStatus({ kind: 'idle', message: 'Cambios descartados.' })
  }

  async function handleSave() {
    if (!content || busy) return
    setBusy(true)
    try {
      const result = await api<{ ok: boolean; commit: string }>('/api/save', {
        method: 'POST',
        body: JSON.stringify(content),
      })
      setSavedContent(JSON.stringify(content))
      setStatus({
        kind: 'success',
        message: `Cambios publicados${result.commit ? ` · ${result.commit.slice(0, 7)}` : ''}.`,
      })
    } catch (error) {
      setStatus({ kind: 'error', message: errorMessage(error) })
    } finally {
      setBusy(false)
    }
  }

  const visibleTranslationKeys = useMemo(() => {
    if (!content) return [] as string[]
    const query = translationQuery.trim().toLowerCase()
    const keys = Object.keys(content.translations.es)
    if (!query) return keys
    return keys.filter((key) => {
      const es = content.translations.es[key] ?? ''
      const en = content.translations.en[key] ?? ''
      return key.toLowerCase().includes(query) || es.toLowerCase().includes(query) || en.toLowerCase().includes(query)
    })
  }, [content, translationQuery])

  return (
    <aside className="admin-panel" aria-label="Editor de contenido">
      <div className="admin-head">
        <div>
          <p className="admin-kicker mono">ADMIN · CONTENIDO</p>
          <h2>Editor del portafolio</h2>
        </div>
        <a className="admin-close" href={homeUrl} aria-label="Cerrar editor">×</a>
      </div>

      <p className={`admin-status ${status.kind}`} role="status" aria-live="polite">
        {status.message}
      </p>

      {!content ? (
        status.kind === 'loading' ? (
          <AdminFormSkeleton />
        ) : (
          <div className="admin-empty">
            <p>El editor usa OAuth de GitHub. Solo la cuenta autorizada puede guardar cambios en <code>main</code>.</p>
            {workerUrl && <a className="admin-button" href={`${workerUrl}/auth`}>Entrar con GitHub</a>}
          </div>
        )
      ) : (
        <>
          <div className="admin-meta mono">
            <span>SESIÓN: {login ?? 'GitHub'}</span>
            <button type="button" onClick={reload}>Recargar</button>
          </div>

          <nav className="admin-tabs" aria-label="Secciones del contenido">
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
            {section === 'site' && (
              <>
                <SectionCard title="Identidad">
                  <div className="admin-grid-2">
                    <Field label="Marca" value={content.site.brand} onChange={(brand) => mutate((draft) => { draft.site.brand = brand })} />
                    <Field label="Símbolo" value={content.site.brandMark} onChange={(brandMark) => mutate((draft) => { draft.site.brandMark = brandMark })} />
                    <Field label="Sufijo" value={content.site.brandSuffix} onChange={(brandSuffix) => mutate((draft) => { draft.site.brandSuffix = brandSuffix })} />
                    <Field label="Nombre visible" value={content.site.displayName} onChange={(displayName) => mutate((draft) => { draft.site.displayName = displayName })} />
                  </div>
                  <LocalizedField label="Rol" value={content.site.role} onChange={(role) => mutate((draft) => { draft.site.role = role })} />
                  <Field
                    label="GitHub"
                    value={content.site.github}
                    placeholder="https://github.com/tu-usuario"
                    onChange={(github) => mutate((draft) => { draft.site.github = github })}
                  />
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={content.site.availability !== null}
                      onChange={(event) => mutate((draft) => {
                        draft.site.availability = event.target.checked ? { es: '', en: '' } : null
                      })}
                    />
                    Mostrar estado de disponibilidad
                  </label>
                  {content.site.availability && (
                    <LocalizedField
                      label="Texto de disponibilidad"
                      value={content.site.availability}
                      onChange={(availability) => mutate((draft) => { draft.site.availability = availability })}
                    />
                  )}
                </SectionCard>

                <SectionCard title="Foto del hero">
                  <p className="admin-note">Pega una URL pública de tu foto. Mientras esté vacía se ve el espacio reservado.</p>
                  <SelectField
                    label="Tipo"
                    value={content.site.heroPhoto.kind}
                    options={heroPhotoKinds}
                    format={(value) => value === 'placeholder' ? 'Sin foto todavía' : 'Imagen'}
                    onChange={(kind) => mutate((draft) => { draft.site.heroPhoto.kind = kind })}
                  />
                  {content.site.heroPhoto.kind === 'image' && (
                    <Field
                      label="URL de la foto"
                      value={content.site.heroPhoto.src ?? ''}
                      placeholder="URL pública de la imagen"
                      onChange={(src) => mutate((draft) => { draft.site.heroPhoto.src = src })}
                    />
                  )}
                  <LocalizedField
                    label="Texto alternativo"
                    value={content.site.heroPhoto.alt}
                    multiline
                    onChange={(alt) => mutate((draft) => { draft.site.heroPhoto.alt = alt })}
                  />
                </SectionCard>

                <SectionCard title="Contacto">
                  <div className="admin-grid-2">
                    <Field label="Correo" value={content.site.contact.email} onChange={(email) => mutate((draft) => { draft.site.contact.email = email })} />
                    <Field label="LinkedIn" value={content.site.contact.linkedin} onChange={(linkedin) => mutate((draft) => { draft.site.contact.linkedin = linkedin })} />
                    <Field label="CV" value={content.site.contact.cv} onChange={(cv) => mutate((draft) => { draft.site.contact.cv = cv })} />
                    <Field label="Ubicación" value={content.site.contact.location} onChange={(location) => mutate((draft) => { draft.site.contact.location = location })} />
                  </div>
                  <p className="admin-note">Estos datos se dejaron vacíos a propósito. Se publicarán solo cuando los rellenes.</p>
                </SectionCard>

                <SectionCard title="Cloudinary">
                  <Field
                    label="Nombre de la nube"
                    value={content.site.cloudinary.cloudName}
                    placeholder="solo el nombre público"
                    hint="No pegues API secrets ni claves privadas aquí."
                    onChange={(cloudName) => mutate((draft) => { draft.site.cloudinary.cloudName = cloudName })}
                  />
                </SectionCard>

                <SectionCard title="Tecnologías">
                  {content.site.technologyGroups.map((group, groupIndex) => (
                    <div className="admin-nested" key={groupIndex}>
                      <LocalizedField
                        label="Nombre del grupo"
                        value={group.label}
                        onChange={(label) => mutate((draft) => { draft.site.technologyGroups[groupIndex].label = label })}
                      />
                      <LinesField
                        label="Tecnologías"
                        items={group.items}
                        hint="Una por línea."
                        onChange={(items) => mutate((draft) => { draft.site.technologyGroups[groupIndex].items = items })}
                      />
                      <button
                        type="button"
                        className="admin-danger"
                        onClick={() => mutate((draft) => { draft.site.technologyGroups.splice(groupIndex, 1) })}
                      >
                        Quitar grupo
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="admin-secondary"
                    onClick={() => mutate((draft) => {
                      draft.site.technologyGroups.push({ label: { es: '', en: '' }, items: [] })
                    })}
                  >
                    + Añadir grupo
                  </button>
                </SectionCard>
              </>
            )}

            {section === 'projects' && (
              <>
                <div className="admin-row admin-row-tools">
                  <button type="button" className="admin-secondary" onClick={() => mutate((draft) => { draft.projects.push(createProject()) })}>
                    + Añadir proyecto
                  </button>
                </div>
                {content.projects.map((project, index) => (
                  <ProjectEditor
                    key={`${project.id}-${index}`}
                    project={project}
                    index={index}
                    total={content.projects.length}
                    onChange={(next) => mutate((draft) => { draft.projects[index] = next })}
                    onMove={(delta) => mutate((draft) => {
                      const target = index + delta
                      if (target < 0 || target >= draft.projects.length) return
                      const [moved] = draft.projects.splice(index, 1)
                      if (moved) draft.projects.splice(target, 0, moved)
                    })}
                    onRemove={() => mutate((draft) => { draft.projects.splice(index, 1) })}
                  />
                ))}
                {content.projects.length === 0 && <p className="admin-note">No hay proyectos. Añade el primero.</p>}
              </>
            )}

            {section === 'events' && (
              <>
                <div className="admin-row admin-row-tools">
                  <button type="button" className="admin-secondary" onClick={() => mutate((draft) => { draft.events.push(createEvent()) })}>
                    + Añadir evento
                  </button>
                </div>
                {content.events.map((event, index) => (
                  <EventEditor
                    key={`${event.id}-${index}`}
                    event={event}
                    index={index}
                    total={content.events.length}
                    onChange={(next) => mutate((draft) => { draft.events[index] = next })}
                    onMove={(delta) => mutate((draft) => {
                      const target = index + delta
                      if (target < 0 || target >= draft.events.length) return
                      const [moved] = draft.events.splice(index, 1)
                      if (moved) draft.events.splice(target, 0, moved)
                    })}
                    onRemove={() => mutate((draft) => { draft.events.splice(index, 1) })}
                  />
                ))}
                {content.events.length === 0 && <p className="admin-note">No hay eventos. Añade el primero.</p>}
              </>
            )}

            {section === 'roles' && (
              <>
                <div className="admin-row admin-row-tools">
                  <button type="button" className="admin-secondary" onClick={() => mutate((draft) => { draft.roles.push(createRole()) })}>
                    + Añadir rol
                  </button>
                </div>
                {content.roles.map((role, index) => (
                  <RoleEditor
                    key={`${role.id}-${index}`}
                    role={role}
                    index={index}
                    total={content.roles.length}
                    onChange={(next) => mutate((draft) => { draft.roles[index] = next })}
                    onMove={(delta) => mutate((draft) => {
                      const target = index + delta
                      if (target < 0 || target >= draft.roles.length) return
                      const [moved] = draft.roles.splice(index, 1)
                      if (moved) draft.roles.splice(target, 0, moved)
                    })}
                    onRemove={() => mutate((draft) => { draft.roles.splice(index, 1) })}
                  />
                ))}
                {content.roles.length === 0 && <p className="admin-note">No hay roles. Añade el primero.</p>}
              </>
            )}

            {section === 'translations' && (
              <>
                <Field
                  label="Buscar texto"
                  value={translationQuery}
                  placeholder="Escribe una palabra o una clave"
                  onChange={setTranslationQuery}
                />
                <p className="admin-note">
                  Edita el texto en español y su traducción. Las claves se mantienen igual para que el sitio no se rompa.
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
                                value={content.translations.es[key] ?? ''}
                                multiline
                                onChange={(value) => mutate((draft) => {
                                  draft.translations.es[key as keyof typeof draft.translations.es] = value
                                })}
                              />
                              <Field
                                label="English"
                                value={content.translations.en[key] ?? ''}
                                multiline
                                onChange={(value) => mutate((draft) => {
                                  draft.translations.en[key as keyof typeof draft.translations.en] = value
                                })}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  )
                })}
                {visibleTranslationKeys.length === 0 && (
                  <p className="admin-note">No hay textos que coincidan con la búsqueda.</p>
                )}
              </>
            )}
          </div>

          <div className="admin-actions">
            <button type="button" className="admin-secondary" disabled={!dirty || busy} onClick={discard}>
              Descartar cambios
            </button>
            <button type="button" className="admin-button" disabled={!dirty || busy} onClick={() => void handleSave()}>
              {busy ? 'Publicando…' : 'Guardar en GitHub'}
            </button>
          </div>
          <p className="admin-hint">Los cambios se publican como un commit directo en <code>main</code>. GitHub Pages se actualiza justo después.</p>
        </>
      )}
    </aside>
  )
}

