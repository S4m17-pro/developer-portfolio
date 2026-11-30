import type { Localized } from './types'

export const site = {
  brand: 'samuel/dev',
  brandMark: 'S.',
  displayName: 'Samuel',
  role: {
    es: 'Desarrollador de software',
    en: 'Software developer',
  } satisfies Localized,
  github: 'https://github.com/S4m17-pro',
  availability: null as Localized | null,
  contact: {
    email: '',
    linkedin: '',
    cv: '',
    location: '',
  },
  cloudinary: {
    cloudName: '',
  },
  technologyGroups: [
    {
      label: { es: 'Lenguajes', en: 'Languages' } satisfies Localized,
      items: ['TypeScript', 'JavaScript', 'Java', 'Python'],
    },
    {
      label: { es: 'Web e interfaces', en: 'Web and interfaces' } satisfies Localized,
      items: ['React', 'Next.js', 'Tailwind CSS'],
    },
    {
      label: { es: 'Datos y flujo de trabajo', en: 'Data and workflow' } satisfies Localized,
      items: ['PostgreSQL', 'Prisma', 'Git'],
    },
  ],
}
