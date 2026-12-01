import type { PortfolioContent } from '../src/data/types.ts'

type UnknownRecord = Record<string, unknown>

const projectCategories = ['featured', 'contribution', 'academic']
const projectOrigins = ['team', 'collaboration', 'academic', 'hackathon', 'personal', 'unconfirmed']
const projectAccents = ['lime', 'cyan', 'violet']
const eventKinds = ['hackathon', 'conference', 'bootcamp', 'workshop', 'course']
const requiredTranslationKeys = [
  'documentTitle',
  'documentDescription',
  'ogTitle',
  'ogDescription',
  'ogLocale',
  'skipLink',
  'brandAria',
  'navLabel',
  'navAbout',
  'navWork',
  'navEvents',
  'navRoles',
  'navContact',
  'openMenu',
  'closeMenu',
  'languageLabel',
  'switchToEnglish',
  'switchToSpanish',
  'heroEyebrow',
  'heroTitleA',
  'heroTitleB',
  'heroIntro',
  'exploreWork',
  'heroTyping2',
  'heroTyping3',
  'heroMeta',
  'scrollHint',
  'heroArtLabel',
  'heroPhotoLabel',
  'githubLabel',
  'aboutLabel',
  'aboutTitleA',
  'aboutTitleB',
  'aboutText',
  'aboutNote',
  'toolboxLabel',
  'workLabel',
  'workTitleA',
  'workTitleB',
  'workIntro',
  'filterLabel',
  'filterAll',
  'filterFeatured',
  'filterContribution',
  'filterAcademic',
  'featuredHeading',
  'otherHeading',
  'emptyState',
  'scopeLabel',
  'mediaPlaceholder',
  'mediaPlaceholderHint',
  'videoFallback',
  'videoLink',
  'noteLabel',
  'footnote',
  'eventsLabel',
  'eventsTitleA',
  'eventsTitleB',
  'eventsIntro',
  'eventFilterLabel',
  'eventFilterAll',
  'eventFilterHackathon',
  'eventFilterConference',
  'eventFilterBootcamp',
  'eventFilterWorkshop',
  'eventFilterCourse',
  'eventOrganizerLabel',
  'eventLocationLabel',
  'eventParticipationLabel',
  'learningsLabel',
  'eventEmptyState',
  'rolesLabel',
  'rolesTitleA',
  'rolesTitleB',
  'rolesIntro',
  'rolePeriodLabel',
  'roleOrganizationLabel',
  'roleLocationLabel',
  'responsibilitiesLabel',
  'roleEvidenceLabel',
  'contactLabel',
  'contactTitleA',
  'contactTitleB',
  'contactText',
  'contactCta',
  'findMe',
  'emailPending',
  'linkedinPending',
  'cvPending',
  'locationPending',
  'contactPendingNote',
  'footerMade',
  'footerNote',
  'backTop',
]

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}

function isLocalized(value: unknown): boolean {
  return isRecord(value) && isString(value.es) && isString(value.en)
}

function isOptionalLocalized(value: unknown): boolean {
  return value === undefined || isLocalized(value)
}

function isLocalizedList(value: unknown): boolean {
  return isRecord(value) && isStringArray(value.es) && isStringArray(value.en)
}

function isStringArray(value: unknown): boolean {
  return Array.isArray(value) && value.every(isString)
}

function isStringIn(value: unknown, values: string[]): boolean {
  return isString(value) && values.includes(value)
}

function isTranslationMap(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every(isString)
}

function isTranslations(value: unknown): boolean {
  if (!isRecord(value)) return false

  const es = value.es
  const en = value.en
  if (!isTranslationMap(es) || !isTranslationMap(en)) return false

  const esKeys = Object.keys(es).sort()
  const enKeys = Object.keys(en).sort()
  const sameKeys = esKeys.length === enKeys.length && esKeys.every((key, index) => key === enKeys[index])

  return sameKeys && requiredTranslationKeys.every((key) => key in es && key in en)
}

function isProjectMedia(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (!isStringIn(value.kind, ['image', 'video', 'placeholder'])) return false
  if (!isLocalized(value.alt)) return false
  if (value.src !== undefined && !isString(value.src)) return false
  if (value.poster !== undefined && !isString(value.poster)) return false
  return true
}

function isProjectLink(value: unknown): boolean {
  return isRecord(value) && isLocalized(value.label) && isString(value.url)
}

function isProject(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (!isString(value.id) || !isString(value.title) || !isBoolean(value.featured)) return false
  if (!Array.isArray(value.categories) || !value.categories.every((item) => isStringIn(item, projectCategories))) return false
  if (!isStringIn(value.origin, projectOrigins)) return false
  if (!isLocalized(value.type) || !isLocalized(value.role) || !isLocalized(value.summary)) return false
  if (!isStringArray(value.tags)) return false
  if (!Array.isArray(value.links) || !value.links.every(isProjectLink)) return false
  if (!isOptionalLocalized(value.note)) return false
  if (!isProjectMedia(value.media)) return false
  return isStringIn(value.accent, projectAccents)
}

function isEvent(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (!isString(value.id) || !isString(value.title)) return false
  if (!isStringIn(value.kind, eventKinds)) return false
  if (!isLocalized(value.date) || !isLocalized(value.organizer) || !isLocalized(value.location)) return false
  if (!isLocalized(value.participation) || !isLocalized(value.summary)) return false
  if (!isLocalizedList(value.learnings) || !isStringArray(value.tags)) return false
  if (!Array.isArray(value.links) || !value.links.every(isProjectLink)) return false
  return isStringIn(value.accent, projectAccents)
}

function isRole(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (!isString(value.id) || !isString(value.title)) return false
  if (!isLocalized(value.organization) || !isLocalized(value.period) || !isLocalized(value.location)) return false
  if (!isLocalized(value.summary)) return false
  if (!isLocalizedList(value.responsibilities) || !isStringArray(value.tags)) return false
  if (!Array.isArray(value.links) || !value.links.every(isProjectLink)) return false
  if (!isProjectMedia(value.media)) return false
  return isStringIn(value.accent, projectAccents)
}

function isSite(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (![value.brand, value.brandMark, value.brandSuffix, value.displayName, value.github].every(isString)) return false
  if (!isLocalized(value.role)) return false
  if (!isProjectMedia(value.heroPhoto)) return false
  if (value.availability !== null && !isLocalized(value.availability)) return false

  const contact = value.contact
  if (!isRecord(contact)) return false
  if (![contact.email, contact.linkedin, contact.cv, contact.location].every(isString)) return false

  const cloudinary = value.cloudinary
  if (!isRecord(cloudinary) || !isString(cloudinary.cloudName)) return false

  const groups = value.technologyGroups
  if (!Array.isArray(groups)) return false

  return groups.every((group) => {
    if (!isRecord(group)) return false
    return isLocalized(group.label) && isStringArray(group.items)
  })
}

export function isPortfolioContent(value: unknown): value is PortfolioContent {
  if (!isRecord(value)) return false
  if (!isSite(value.site)) return false
  if (!Array.isArray(value.projects) || !value.projects.every(isProject)) return false
  if (!Array.isArray(value.events) || !value.events.every(isEvent)) return false
  if (!Array.isArray(value.roles) || !value.roles.every(isRole)) return false
  return isTranslations(value.translations)
}
