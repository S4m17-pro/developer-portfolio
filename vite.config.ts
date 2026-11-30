import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import content from './src/content/content.json' with { type: 'json' }

const defaultSeo = content.translations.es

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }
  return value.replace(/[&<>"']/g, (char) => entities[char] ?? char)
}

export default defineConfig({
  base: '/developer-portfolio/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'portfolio-meta-from-content',
      transformIndexHtml(html) {
        return html
          .replaceAll('%PORTFOLIO_TITLE%', escapeHtml(defaultSeo.documentTitle))
          .replaceAll('%PORTFOLIO_DESCRIPTION%', escapeHtml(defaultSeo.documentDescription))
          .replaceAll('%PORTFOLIO_OG_TITLE%', escapeHtml(defaultSeo.ogTitle))
          .replaceAll('%PORTFOLIO_OG_DESCRIPTION%', escapeHtml(defaultSeo.ogDescription))
          .replaceAll('%PORTFOLIO_OG_LOCALE%', escapeHtml(defaultSeo.ogLocale))
          .replaceAll('%PORTFOLIO_OG_LOCALE_ALTERNATE%', escapeHtml(content.translations.en.ogLocale))
      },
    },
  ],
  build: {
    outDir: 'dist',
  },
})
