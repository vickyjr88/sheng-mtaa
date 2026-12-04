import privacyHtml from '../content/privacy.html?raw'
import termsHtml from '../content/terms.html?raw'
import { usePageTitle } from '../hooks/usePageTitle'

// Terms are the same text as shengmtaa.com/terms; the privacy policy was
// rewritten here on 2026-12-04 and copied to the Rails site. Both live as
// HTML files in src/content (our own static copy, never user input).
const PAGES = {
  terms: { title: 'Terms of Service', html: termsHtml },
  privacy: { title: 'Privacy Policy', html: privacyHtml },
} as const

export function LegalPage({ page }: { page: keyof typeof PAGES }) {
  const { title, html } = PAGES[page]
  usePageTitle(title)
  return (
    <article className="rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-2xl font-black text-ink">{title}</h1>
      <div className="legal mt-4" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  )
}
