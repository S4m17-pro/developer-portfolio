import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

type SkeletonProps = {
  className?: string
  delay?: number
  style?: CSSProperties
}

/**
 * Shimmer placeholder. The sweep is a compositor-only transform so it stays
 * cheap on mobile, and it is disabled entirely with `prefers-reduced-motion`.
 */
export function Skeleton({ className = '', delay = 0, style }: SkeletonProps) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      style={{ ...style, '--skeleton-delay': `${delay}s` } as CSSProperties}
      aria-hidden="true"
    />
  )
}

/**
 * Tracks whether an <img> has painted, also covering images that were already
 * cached before React hydrated (where `onLoad` never fires).
 */
export function useImageLoad(src?: string) {
  const ref = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
    const node = ref.current
    if (node?.complete && node.naturalWidth > 0) setLoaded(true)
  }, [src])

  return {
    ref,
    loaded,
    onLoad: () => setLoaded(true),
    onError: () => setLoaded(true),
  }
}

const tabWidths = ['62%', '80%', '55%', '74%', '48%', '68%', '58%']

export function AdminFormSkeleton() {
  return (
    <div className="admin-skeleton" role="status" aria-live="polite">
      <div className="admin-skeleton-tabs">
        {tabWidths.map((width, index) => (
          <Skeleton key={index} className="admin-skeleton-tab" delay={index * 0.05} style={{ width }} />
        ))}
      </div>

      <div className="admin-skeleton-card">
        <Skeleton className="admin-skeleton-line" style={{ width: '38%', height: 12 }} />
        <div className="admin-skeleton-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="admin-skeleton-field">
              <Skeleton className="admin-skeleton-line" style={{ width: '46%', height: 9 }} delay={0.05 + index * 0.05} />
              <Skeleton className="admin-skeleton-input" delay={0.1 + index * 0.05} />
            </div>
          ))}
        </div>
        <Skeleton className="admin-skeleton-line" style={{ width: '72%', height: 9 }} delay={0.3} />
        <Skeleton className="admin-skeleton-input admin-skeleton-input-tall" delay={0.35} />
      </div>

      <div className="admin-skeleton-card">
        <Skeleton className="admin-skeleton-line" style={{ width: '30%', height: 12 }} delay={0.1} />
        <Skeleton className="admin-skeleton-input" delay={0.15} />
        <Skeleton className="admin-skeleton-input" delay={0.2} />
      </div>

      <span className="sr-only">Cargando editor…</span>
    </div>
  )
}

export function AdminPanelSkeleton() {
  return (
    <aside className="admin-panel admin-panel-skeleton" aria-label="Cargando editor de contenido">
      <div className="admin-head">
        <div className="admin-skeleton-heading">
          <Skeleton className="admin-skeleton-line" style={{ width: 120, height: 8 }} />
          <Skeleton className="admin-skeleton-line" style={{ width: 210, height: 20 }} delay={0.05} />
        </div>
      </div>
      <Skeleton className="admin-skeleton-line" style={{ width: '46%', height: 10 }} delay={0.1} />
      <AdminFormSkeleton />
    </aside>
  )
}
