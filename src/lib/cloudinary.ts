import { site } from '../data/site'

const widths = [480, 800, 1200]

function transform(url: string, resource: 'image' | 'video', width?: number): string {
  const value = url.trim()
  if (!value) return ''
  const base = `f_auto,q_auto${width ? `,c_limit,w_${width}` : ''}`

  if (/^https?:\/\//i.test(value)) {
    const match = value.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload)\/(.*)$/i)
    if (!match) return value
    const [, prefix, , rest] = match
    const parts = rest.split('/')
    const hasTransformation = (parts[0] ?? '').includes(',')
    const assetPath = hasTransformation ? parts.slice(1).join('/') : rest
    return `${prefix}/${base}/${assetPath}`
  }

  if (!site.cloudinary.cloudName) return ''
  const cloud = encodeURIComponent(site.cloudinary.cloudName.trim())
  return `https://res.cloudinary.com/${cloud}/${resource}/upload/${base}/${value.replace(/^\/+/, '')}`
}

export function mediaUrl(url: string | undefined, resource: 'image' | 'video' = 'image'): string {
  return url ? transform(url, resource) : ''
}

export function mediaSrcSet(url: string | undefined, resource: 'image' | 'video' = 'image'): string {
  if (!url) return ''
  return widths.map((width) => `${transform(url, resource, width)} ${width}w`).join(', ')
}
