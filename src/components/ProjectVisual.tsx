import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { localize, type ProjectMedia } from '../data/types'
import { useI18n } from '../i18n/I18nContext'
import { mediaSrcSet, mediaUrl } from '../lib/cloudinary'
import { Skeleton, useImageLoad } from './Skeleton'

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
  const image = useImageLoad(imageUrl)
  const [videoReady, setVideoReady] = useState(false)

  const showImageSkeleton = media.kind === 'image' && Boolean(imageUrl) && !image.loaded
  const showVideoSkeleton = media.kind === 'video' && Boolean(videoUrl) && !videoReady

  return (
    <div
      className={`project-visual ${compact ? 'is-compact' : ''} ${compact ? '' : 'shine'} accent-${item.accent}`}
      data-art={item.id}
    >
      {(showImageSkeleton || showVideoSkeleton) && (
        <Skeleton className={`visual-skeleton ${compact ? 'is-compact' : ''}`.trim()} />
      )}

      {media.kind === 'image' && imageUrl ? (
        <img
          ref={image.ref}
          className={`visual-media ${image.loaded ? 'is-loaded' : ''}`.trim()}
          src={imageUrl}
          srcSet={mediaSrcSet(media.src)}
          sizes={compact ? '(max-width: 640px) 88px, 120px' : '(max-width: 900px) 100vw, 56vw'}
          alt={localize(media.alt, lang)}
          loading="lazy"
          decoding="async"
          onLoad={image.onLoad}
          onError={image.onError}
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
            onLoadedMetadata={() => setVideoReady(true)}
            onError={() => setVideoReady(true)}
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
