export type Lang = 'es' | 'en'

export type Localized = Record<Lang, string>

export type ProjectCategory = 'featured' | 'contribution' | 'academic'

export type ProjectOrigin =
  | 'team'
  | 'collaboration'
  | 'academic'
  | 'hackathon'
  | 'personal'
  | 'unconfirmed'

export interface ProjectMedia {
  kind: 'image' | 'video' | 'placeholder'
  src?: string
  poster?: string
  alt: Localized
}

export interface ProjectLink {
  label: Localized
  url: string
}

export interface Project {
  id: string
  title: string
  featured: boolean
  categories: ProjectCategory[]
  origin: ProjectOrigin
  type: Localized
  role: Localized
  summary: Localized
  tags: string[]
  links: ProjectLink[]
  note?: Localized
  media: ProjectMedia
  accent: 'lime' | 'cyan' | 'violet'
}

export interface TechnologyGroup {
  label: Localized
  items: string[]
}

export interface Site {
  brand: string
  brandMark: string
  brandSuffix: string
  displayName: string
  role: Localized
  github: string
  availability: Localized | null
  contact: {
    email: string
    linkedin: string
    cv: string
    location: string
  }
  cloudinary: {
    cloudName: string
  }
  technologyGroups: TechnologyGroup[]
}

export interface PortfolioContent {
  site: Site
  projects: Project[]
  translations: Record<Lang, Record<string, string>>
}

export function localize(value: Localized, lang: Lang): string {
  return value[lang]
}
