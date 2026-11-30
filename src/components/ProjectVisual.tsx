import { ArrowUpRight } from 'lucide-react'
import { localize, type ProjectMedia } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import { mediaSrcSet, mediaUrl } from '../lib/cloudinary'

type VisualItem = {
  id: string
  title: string
  accent: 'lime' | 'cyan' | 'violet'
  media: ProjectMedia
}

export function ProjectVisual({ item, compact = false }: { item: VisualItem; compact?: boolean }) {
  const { lang, t } = useI18n()
  const { media } = item
  const imageUrl = media.kind === 'image' ? mediaUrl(media.src) : ''
  const videoUrl = media.kind === 'video' ? mediaUrl(media.src, 'video') : ''
  const posterUrl = media.kind === 'video' ? mediaUrl(media.poster) : ''

  return (
    <div
      className={`project-visual ${compact ? 'is-compact' : ''} ${compact ? '' : 'shine'} accent-${item.accent}`}
      data-art={item.id}
    >
      {media.kind === 'image' && imageUrl ? (
        <img
          className="visual-media"
          src={imageUrl}
          srcSet={mediaSrcSet(media.src)}
          sizes={compact ? '(max-width: 640px) 88px, 120px' : '(max-width: 900px) 100vw, 56vw'}
          alt={localize(media.alt, lang)}
          loading="lazy"
          decoding="async"
        />
      ) : null}

      {media.kind === 'video' && videoUrl ? (
        <>
          <video
            className="visual-media"
            controls
            playsInline
            preload="metadata"
            poster={posterUrl || undefined}
            aria-label={localize(media.alt, lang)}
          >
            <source src={videoUrl} type="video/mp4" />
            {t('videoFallback')}
          </video>
          <a className="video-alternative mono" href={videoUrl} target="_blank" rel="noreferrer noopener">
            {t('videoLink')} <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </>
      ) : null}

      {!imageUrl && !videoUrl ? (
        <>
          <div className="placeholder-art" aria-hidden="true">
            <div className="placeholder-window">
              <span className="placeholder-glyph">{item.title.charAt(0)}</span>
              <span className="placeholder-bars"><i /><i /><i /></span>
            </div>
          </div>
          <span className="placeholder-caption mono" aria-hidden="true">
            <span className="placeholder-dot" />{t('mediaPlaceholder')}
          </span>
          <p className="sr-only">{localize(media.alt, lang)}. {t('mediaPlaceholderHint')}</p>
        </>
      ) : null}
    </div>
  )
}
