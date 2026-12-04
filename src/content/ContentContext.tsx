import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import staticContent from '../content/content.json'
import type { PortfolioContent } from '../data/types'

const workerUrl = import.meta.env.VITE_ADMIN_WORKER_URL?.replace(/\/$/, '')
const sessionStorageKey = 'portfolio_admin_session'

let sessionToken = ''

export type StatusKind = 'idle' | 'loading' | 'success' | 'error'
export type Status = { kind: StatusKind; message: string }

export class UnauthorizedError extends Error {
  constructor() {
    super('Sesión expirada. Vuelve a iniciar sesión.')
    this.name = 'UnauthorizedError'
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error inesperado'
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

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
    window.localStorage.setItem(sessionStorageKey, token)
  } catch {}
  try {
    window.sessionStorage.removeItem(sessionStorageKey)
  } catch {}
}

function clearSessionToken() {
  sessionToken = ''
  try {
    window.localStorage.removeItem(sessionStorageKey)
  } catch {}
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
    const stored = window.localStorage.getItem(sessionStorageKey)
    if (stored) return stored
  } catch {}
  try {
    const legacy = window.sessionStorage.getItem(sessionStorageKey)
    if (legacy) {
      persistSessionToken(legacy)
      return legacy
    }
  } catch {}
  return ''
}

sessionToken = loadSessionToken()

export async function endWorkerSession(token: string) {
  if (!workerUrl) return
  try {
    await fetch(`${workerUrl}/api/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
  } catch {}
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
    const stale = sessionToken
    clearSessionToken()
    void endWorkerSession(stale)
    throw new UnauthorizedError()
  }
  const payload = await response.json().catch(() => null) as { error?: string } | null
  if (!response.ok) throw new Error(payload?.error ?? `Petición fallida (${response.status})`)
  return payload as unknown as T
}

function isAdminUrl(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('admin') === '1'
}

const baseContent = staticContent as unknown as PortfolioContent

interface ContentValue {
  content: PortfolioContent
  admin: boolean
  editing: boolean
  setEditing: (editing: boolean) => void
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  status: Status
  login: string | null
  needsLogin: boolean
  dirty: boolean
  busy: boolean
  update: (mutator: (draft: PortfolioContent) => void) => void
  save: () => Promise<void>
  discard: () => void
  reload: () => Promise<void>
  logout: () => Promise<void>
}

const ContentContext = createContext<ContentValue | null>(null)

export function ContentProvider({ children }: { children: ReactNode }) {
  const admin = useMemo(isAdminUrl, [])
  const [content, setContent] = useState<PortfolioContent>(baseContent)
  const [savedContent, setSavedContent] = useState('')
  const [status, setStatus] = useState<Status>(
    admin ? { kind: 'loading', message: 'Conectando…' } : { kind: 'idle', message: '' },
  )
  const [login, setLogin] = useState<string | null>(null)
  const [needsLogin, setNeedsLogin] = useState(false)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const dirty = admin && savedContent !== '' && JSON.stringify(content) !== savedContent

  const load = useCallback(async () => {
    if (!admin) return
    if (!workerUrl) {
      setStatus({ kind: 'error', message: 'Configura VITE_ADMIN_WORKER_URL para usar el editor.' })
      return
    }

    setStatus({ kind: 'loading', message: 'Comprobando sesión…' })
    try {
      const session = await api<{ authenticated: boolean; login: string | null }>('/api/session')
      if (!session.authenticated) {
        clearSessionToken()
        setLogin(null)
        setNeedsLogin(true)
        setEditing(false)
        setStatus({ kind: 'idle', message: 'Inicia sesión con GitHub para editar el contenido.' })
        return
      }

      const next = await api<PortfolioContent>('/api/config')
      setContent(next)
      setSavedContent(JSON.stringify(next))
      setLogin(session.login)
      setNeedsLogin(false)
      setEditing(true)
      setStatus({ kind: 'success', message: `Sesión activa como ${session.login ?? 'GitHub'}.` })
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        setLogin(null)
        setNeedsLogin(true)
        setEditing(false)
        setStatus({ kind: 'idle', message: error.message })
        return
      }
      setStatus({ kind: 'error', message: errorMessage(error) })
    }
  }, [admin])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.body.classList.toggle('is-admin-editing', admin && editing)
    return () => document.body.classList.remove('is-admin-editing')
  }, [admin, editing])

  const update = useCallback((mutator: (draft: PortfolioContent) => void) => {
    setContent((previous) => {
      const draft = clone(previous)
      mutator(draft)
      return draft
    })
  }, [])

  const save = useCallback(async () => {
    if (!admin || busy) return
    setBusy(true)
    try {
      const result = await api<{ ok: boolean; commit: string }>('/api/save', {
        method: 'POST',
        body: JSON.stringify(content),
      })
      setSavedContent(JSON.stringify(content))
      setNeedsLogin(false)
      setStatus({
        kind: 'success',
        message: `Cambios publicados${result.commit ? ` · ${result.commit.slice(0, 7)}` : ''}.`,
      })
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        setNeedsLogin(true)
        setStatus({ kind: 'idle', message: error.message })
        return
      }
      setStatus({ kind: 'error', message: errorMessage(error) })
    } finally {
      setBusy(false)
    }
  }, [admin, busy, content])

  const discard = useCallback(() => {
    if (!savedContent) return
    setContent(JSON.parse(savedContent) as PortfolioContent)
    setStatus({ kind: 'idle', message: 'Cambios descartados.' })
  }, [savedContent])

  const reload = useCallback(async () => {
    if (dirty && !window.confirm('Tienes cambios sin publicar. ¿Descartarlos y recargar?')) return
    await load()
  }, [dirty, load])

  const logout = useCallback(async () => {
    if (dirty && !window.confirm('Tienes cambios sin publicar. ¿Cerrar sesión y descartarlos?')) return
    const previous = sessionToken
    clearSessionToken()
    setLogin(null)
    setNeedsLogin(true)
    setEditing(false)
    setDrawerOpen(false)
    setContent(baseContent)
    setSavedContent('')
    setStatus({ kind: 'idle', message: 'Sesión cerrada. Inicia sesión con GitHub para editar el contenido.' })
    await endWorkerSession(previous)
  }, [dirty])

  const value = useMemo<ContentValue>(
    () => ({
      content,
      admin,
      editing,
      setEditing,
      drawerOpen,
      setDrawerOpen,
      status,
      login,
      needsLogin,
      dirty,
      busy,
      update,
      save,
      discard,
      reload,
      logout,
    }),
    [content, admin, editing, drawerOpen, status, login, needsLogin, dirty, busy, update, save, discard, reload, logout],
  )

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent(): ContentValue {
  const value = useContext(ContentContext)
  if (!value) throw new Error('useContent must be used inside ContentProvider')
  return value
}
