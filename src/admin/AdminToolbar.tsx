import { useEffect } from 'react'
import { useContent } from '../content/ContentContext'
import { useI18n } from '../i18n/I18nContext'

const workerUrl = import.meta.env.VITE_ADMIN_WORKER_URL?.replace(/\/$/, '')

export function AdminToolbar() {
  const {
    admin,
    editing,
    setEditing,
    status,
    login,
    needsLogin,
    dirty,
    busy,
    save,
    discard,
    drawerOpen,
    setDrawerOpen,
    logout,
    reload,
  } = useContent()
  const { lang, setLang } = useI18n()

  useEffect(() => {
    if (!admin || !login) return
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (dirty && !busy) void save()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [admin, login, dirty, busy, save])

  if (!admin) return null

  const authenticated = Boolean(login)

  return (
    <div className="admin-toolbar" role="region" aria-label="Barra de administración">
      <span className="admin-toolbar-brand mono">ADMIN</span>

      {authenticated ? (
        <>
          <span className={`admin-toolbar-status ${status.kind}`} role="status" aria-live="polite">
            {dirty ? 'Cambios sin publicar' : status.message}
          </span>

          <button
            type="button"
            className={`admin-toolbar-toggle ${editing ? 'is-active' : ''}`.trim()}
            aria-pressed={editing}
            onClick={() => setEditing(!editing)}
          >
            {editing ? 'Editando' : 'Previsualizar'}
          </button>

          <div className="admin-toolbar-lang" role="group" aria-label="Idioma de edición">
            {(['es', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                className={lang === code ? 'is-active' : ''}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button type="button" disabled={!dirty || busy} onClick={() => void save()}>
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
          <button type="button" disabled={!dirty || busy} onClick={discard}>Descartar</button>
          <button type="button" aria-pressed={drawerOpen} onClick={() => setDrawerOpen(!drawerOpen)}>
            {drawerOpen ? 'Cerrar panel' : 'Panel'}
          </button>
          <button type="button" onClick={() => void reload()}>Recargar</button>
          <button type="button" onClick={() => void logout()}>Salir</button>
        </>
      ) : (
        <>
          <span className={`admin-toolbar-status ${status.kind}`} role="status" aria-live="polite">
            {status.message}
          </span>
          {workerUrl && (needsLogin || status.kind !== 'loading') && (
            <a className="admin-button" href={`${workerUrl}/auth`}>Entrar con GitHub</a>
          )}
        </>
      )}
    </div>
  )
}
