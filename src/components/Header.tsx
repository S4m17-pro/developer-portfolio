import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { site } from '../data/site'
import { useI18n, useSiteCopy } from '../i18n/I18nContext'
import type { TranslationKey } from '../i18n/translations'

const navigation: { href: string; key: TranslationKey }[] = [
  { href: '#about', key: 'navAbout' },
  { href: '#work', key: 'navWork' },
  { href: '#contact', key: 'navContact' },
]

function LanguageSwitch({ mobile = false }: { mobile?: boolean }) {
  const { lang, setLang, t } = useI18n()

  return (
    <div className={`language-switch ${mobile ? 'w-full justify-between' : ''}`} role="group" aria-label={t('languageLabel')}>
      {(['es', 'en'] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={lang === code ? 'active' : ''}
        >
          <span aria-hidden="true">{code.toUpperCase()}</span>
          <span className="sr-only">{code === 'es' ? t('switchToSpanish') : t('switchToEnglish')}</span>
        </button>
      ))}
    </div>
  )
}

export function Header() {
  const { t } = useI18n()
  const { availability } = useSiteCopy()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <header className="site-header">
      <div className="header-inner section-wrap">
        <a href="#home" className="brand" aria-label={t('brandAria')}>
          <span className="brand-mark" aria-hidden="true">{site.brandMark}</span>
          <span>{site.brand.split('/')[0]}<span className="brand-muted">{site.brandSuffix}</span></span>
        </a>

        <nav className="desktop-nav" aria-label={t('navLabel')}>
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>{t(item.key)}</a>
          ))}
        </nav>

        <div className="header-actions">
          <div className="header-language"><LanguageSwitch /></div>
          {availability && (
            <a className="availability" href="#contact">
              <span className="status-dot" aria-hidden="true" />
              <span>{availability}</span>
            </a>
          )}
          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label={t('navLabel')}>
          {navigation.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{t(item.key)}</a>
          ))}
          <div className="mobile-language"><LanguageSwitch mobile /></div>
        </nav>
      )}
    </header>
  )
}
