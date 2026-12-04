import {
  createElement,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { useContent } from '../content/ContentContext'
import type { Localized } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import type { TranslationKey } from '../i18n/translations'

type EditableTag =
  | 'span'
  | 'p'
  | 'div'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'strong'
  | 'em'
  | 'small'
  | 'li'
  | 'dt'
  | 'dd'
  | 'figcaption'
  | 'blockquote'

type PopoverPosition = { left: number; top: number; width: number; mobile: boolean }

function computePosition(rect: DOMRect): PopoverPosition {
  const width = Math.min(340, window.innerWidth - 16)
  const margin = 8
  const height = 300

  if (window.innerWidth < 640) {
    return { left: margin, top: window.innerHeight - Math.min(height, 380), width: window.innerWidth - margin * 2, mobile: true }
  }

  let left = rect.left
  if (left + width > window.innerWidth - margin) left = window.innerWidth - width - margin
  if (left < margin) left = margin

  let top = rect.bottom + margin
  if (top + height > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - height - margin)
  }

  return { left, top, width, mobile: false }
}

function usePopover(value: Localized, onCommit: (next: Localized) => void, label: string, multiline: boolean) {
  const { admin, editing } = useContent()
  const active = admin && editing
  const triggerRef = useRef<HTMLElement | null>(null)
  const popRef = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Localized>(value)
  const [position, setPosition] = useState<PopoverPosition | null>(null)

  function openEditor() {
    setDraft(value)
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) setPosition(computePosition(rect))
    setOpen(true)
  }

  function close() {
    setOpen(false)
    setPosition(null)
  }

  function commit() {
    onCommit(draft)
    close()
  }

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (popRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      close()
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        commit()
      }
    }
    function onReflow() {
      const rect = triggerRef.current?.getBoundingClientRect()
      if (rect) setPosition(computePosition(rect))
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onReflow)
    window.addEventListener('scroll', onReflow, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onReflow)
      window.removeEventListener('scroll', onReflow, true)
    }
  })

  const popover = open && position && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={popRef}
          className={`admin-inline-pop${position.mobile ? ' is-mobile' : ''}`}
          style={{ left: position.left, top: position.top, width: position.width }}
          role="dialog"
          aria-label={`Editar ${label}`}
        >
          <div className="admin-inline-head">
            <span className="mono">{label}</span>
            <button type="button" className="admin-close" aria-label="Cerrar editor" onClick={close}>×</button>
          </div>
          <label className="admin-inline-field">
            <span>Español</span>
            <textarea
              autoFocus
              rows={multiline ? 3 : 2}
              value={draft.es}
              onChange={(event) => setDraft({ ...draft, es: event.target.value })}
            />
          </label>
          <label className="admin-inline-field">
            <span>English</span>
            <textarea
              rows={multiline ? 3 : 2}
              value={draft.en}
              onChange={(event) => setDraft({ ...draft, en: event.target.value })}
            />
          </label>
          <div className="admin-inline-actions">
            <button type="button" className="admin-secondary" onClick={close}>Cancelar</button>
            <button type="button" className="admin-button" onClick={commit}>Aplicar</button>
          </div>
          <p className="admin-inline-hint">Ctrl/⌘ + Enter para aplicar. Los cambios se guardan al publicar.</p>
        </div>,
        document.body,
      )
    : null

  return { active, open, triggerRef, openEditor, close, popover }
}

function triggerProps(active: boolean, open: boolean, onOpen: () => void) {
  if (!active) return {}
  return {
    role: 'button' as const,
    tabIndex: 0,
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': open,
    onClick: (event: ReactMouseEvent) => {
      event.preventDefault()
      event.stopPropagation()
      onOpen()
    },
    onKeyDown: (event: ReactKeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onOpen()
      }
    },
  }
}

function renderTag(
  as: EditableTag,
  className: string | undefined,
  active: boolean,
  ref: Ref<HTMLElement>,
  props: Record<string, unknown>,
  children: ReactNode,
) {
  const Tag = as as ElementType
  return createElement(
    Tag,
    {
      ref,
      className: [className, active ? 'admin-editable' : ''].filter(Boolean).join(' ') || undefined,
      ...props,
    },
    children,
  )
}

export function EditableCopy({
  k,
  as = 'span',
  className,
  multiline = false,
  label,
}: {
  k: TranslationKey
  as?: EditableTag
  className?: string
  multiline?: boolean
  label?: string
}) {
  const { content, update } = useContent()
  const { lang } = useI18n()
  const value: Localized = {
    es: content.translations.es[k] ?? '',
    en: content.translations.en[k] ?? '',
  }

  const { active, open, triggerRef, openEditor, popover } = usePopover(
    value,
    (next) => update((draft) => {
      draft.translations.es[k] = next.es
      draft.translations.en[k] = next.en
    }),
    label ?? k,
    multiline,
  )

  const text = value[lang]

  return (
    <>
      {renderTag(as, className, active, triggerRef, triggerProps(active, open, openEditor), text)}
      {popover}
    </>
  )
}

export function EditableText({
  value,
  onChange,
  as = 'span',
  className,
  multiline = false,
  label = 'Texto',
}: {
  value: Localized
  onChange: (next: Localized) => void
  as?: EditableTag
  className?: string
  multiline?: boolean
  label?: string
}) {
  const { lang } = useI18n()
  const { active, open, triggerRef, openEditor, popover } = usePopover(value, onChange, label, multiline)

  return (
    <>
      {renderTag(as, className, active, triggerRef, triggerProps(active, open, openEditor), value[lang])}
      {popover}
    </>
  )
}

function useRawPopover(value: string, onCommit: (next: string) => void, label: string, multiline: boolean, placeholder?: string) {
  const { admin, editing } = useContent()
  const active = admin && editing
  const triggerRef = useRef<HTMLElement | null>(null)
  const popRef = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const [position, setPosition] = useState<PopoverPosition | null>(null)

  function openEditor() {
    setDraft(value)
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) setPosition(computePosition(rect))
    setOpen(true)
  }

  function close() {
    setOpen(false)
    setPosition(null)
  }

  function commit() {
    onCommit(draft)
    close()
  }

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (popRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      close()
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        commit()
      }
    }
    function onReflow() {
      const rect = triggerRef.current?.getBoundingClientRect()
      if (rect) setPosition(computePosition(rect))
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onReflow)
    window.addEventListener('scroll', onReflow, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onReflow)
      window.removeEventListener('scroll', onReflow, true)
    }
  })

  const popover = open && position && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={popRef}
          className={`admin-inline-pop${position.mobile ? ' is-mobile' : ''}`}
          style={{ left: position.left, top: position.top, width: position.width }}
          role="dialog"
          aria-label={`Editar ${label}`}
        >
          <div className="admin-inline-head">
            <span className="mono">{label}</span>
            <button type="button" className="admin-close" aria-label="Cerrar editor" onClick={close}>×</button>
          </div>
          <label className="admin-inline-field">
            <span>{label}</span>
            <textarea
              autoFocus
              rows={multiline ? 3 : 2}
              value={draft}
              placeholder={placeholder}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <div className="admin-inline-actions">
            <button type="button" className="admin-secondary" onClick={close}>Cancelar</button>
            <button type="button" className="admin-button" onClick={commit}>Aplicar</button>
          </div>
          <p className="admin-inline-hint">Ctrl/⌘ + Enter para aplicar. Los cambios se guardan al publicar.</p>
        </div>,
        document.body,
      )
    : null

  return { active, open, triggerRef, openEditor, popover }
}

export function EditableRaw({
  value,
  onChange,
  as = 'span',
  className,
  multiline = false,
  label = 'Texto',
  placeholder,
}: {
  value: string
  onChange: (next: string) => void
  as?: EditableTag
  className?: string
  multiline?: boolean
  label?: string
  placeholder?: string
}) {
  const { active, open, triggerRef, openEditor, popover } = useRawPopover(value, onChange, label, multiline, placeholder)

  return (
    <>
      {renderTag(as, className, active, triggerRef, triggerProps(active, open, openEditor), value || placeholder || '')}
      {popover}
    </>
  )
}
