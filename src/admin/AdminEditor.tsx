import { useCallback, useEffect, useState } from 'react'
import type { PortfolioContent } from '../data/types'

const workerUrl = import.meta.env.VITE_ADMIN_WORKER_URL?.replace(/\/$/, '')
const homeUrl = import.meta.env.BASE_URL || '/'

type SectionId = 'all' | 'site' | 'projects' | 'translations'
type Status = { kind: 'idle' | 'loading' | 'success' | 'error'; message: string }

const sections: { id: SectionId; label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'site', label: 'Perfil' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'translations', label: 'Textos' },
]

function draftsFor(content: PortfolioContent): Record<SectionId, string> {
  return {
    all: JSON.stringify(content, null, 2),
    site: JSON.stringify(content.site, null, 2),
    projects: JSON.stringify(content.projects, null, 2),
    translations: JSON.stringify(content.translations, null, 2),
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error inesperado'
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!workerUrl) throw new Error('Falta VITE_ADMIN_WORKER_URL')

  const headers = new Headers(init?.headers)
  if (init?.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${workerUrl}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })
  const payload = await response.json().catch(() => null) as { error?: string } | null
  if (!response.ok) throw new Error(payload?.error ?? `Petición fallida (${response.status})`)
  return payload as unknown as T
}

export function AdminEditor() {
  const [content, setContent] = useState<PortfolioContent | null>(null)
  const [drafts, setDrafts] = useState<Record<SectionId, string> | null>(null)
  const [section, setSection] = useState<SectionId>('all')
  const [status, setStatus] = useState<Status>({ kind: 'loading', message: 'Conectando…' })
  const [login, setLogin] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!workerUrl) {
      setStatus({ kind: 'error', message: 'Configura VITE_ADMIN_WORKER_URL para usar el editor.' })
      return
    }

    setStatus({ kind: 'loading', message: 'Comprobando sesión…' })
    try {
      const session = await api<{ authenticated: boolean; login: string | null }>('/api/session')
      if (!session.authenticated) {
        setStatus({ kind: 'error', message: 'Inicia sesión con GitHub para editar el contenido.' })
        return
      }

      const next = await api<PortfolioContent>('/api/config')
      setContent(next)
      setDrafts(draftsFor(next))
      setLogin(session.login)
      setStatus({ kind: 'success', message: `Sesión activa como ${session.login ?? 'GitHub'}.` })
    } catch (error) {
      setStatus({ kind: 'error', message: errorMessage(error) })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function currentContent(): PortfolioContent {
    if (!content || !drafts) throw new Error('El contenido todavía no se ha cargado.')

    const parsed: unknown = JSON.parse(drafts[section])
    if (section === 'all') {
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('El contenido debe ser un objeto JSON.')
      }
      return parsed as PortfolioContent
    }

    return { ...content, [section]: parsed } as PortfolioContent
  }

  function handleApply() {
    try {
      const next = currentContent()
      setContent(next)
      setDrafts(draftsFor(next))
      setStatus({ kind: 'success', message: 'Sección aplicada al borrador.' })
    } catch (error) {
      setStatus({ kind: 'error', message: errorMessage(error) })
    }
  }

  async function handleSave() {
    setBusy(true)
    try {
      const next = currentContent()
      const result = await api<{ ok: boolean; commit: string }>('/api/save', {
        method: 'POST',
        body: JSON.stringify(next),
      })
      setContent(next)
      setDrafts(draftsFor(next))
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

  const activeLabel = sections.find((item) => item.id === section)?.label ?? 'contenido'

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
        <div className="admin-empty">
          <p>El editor usa OAuth de GitHub. Solo la cuenta autorizada puede guardar cambios en <code>main</code>.</p>
          {workerUrl && <a className="admin-button" href={`${workerUrl}/auth`}>Entrar con GitHub</a>}
        </div>
      ) : (
        <>
          <div className="admin-meta mono">
            <span>SESIÓN: {login ?? 'GitHub'}</span>
            <button type="button" onClick={() => void load()}>Recargar</button>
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

          <label className="admin-label mono" htmlFor="admin-json">JSON · {activeLabel.toUpperCase()}</label>
          <textarea
            id="admin-json"
            className="admin-textarea"
            value={drafts?.[section] ?? ''}
            onChange={(event) => setDrafts((previous) => previous ? { ...previous, [section]: event.target.value } : previous)}
            spellCheck={false}
          />

          <div className="admin-actions">
            <button type="button" className="admin-secondary" onClick={handleApply}>Aplicar sección</button>
            <button type="button" className="admin-button" disabled={busy} onClick={() => void handleSave()}>
              {busy ? 'Publicando…' : 'Guardar en GitHub'}
            </button>
          </div>
          <p className="admin-hint">Aplica la sección antes de guardar. El Worker valida el JSON y crea un commit directo en <code>main</code>.</p>
        </>
      )}
    </aside>
  )
}
