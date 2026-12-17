import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE, applyMeta, dropStaleStructuredData, isPrivatePath, ogImageUrl, sectionFor, wordCanonical } from '../seo/meta'

export const SITE_NAME = SITE.name

export interface PageMetaOptions {
  // Shown in search results and link previews; defaults to the section's.
  description?: string | null
  // A full image URL; defaults to the section's preview graphic.
  image?: string | null
  type?: 'website' | 'article' | 'product'
}

// Sets the page title ("Mathe · Sheng Mtaa") plus the description,
// canonical link, social preview tags and robots rule for the current
// route. Pass no title (e.g. while data loads) for the section's own title.
export function usePageTitle(title?: string | null, options: PageMetaOptions = {}) {
  const { pathname, search } = useLocation()
  const { description, image, type } = options

  useEffect(() => {
    const section = sectionFor(pathname)
    const isHome = pathname === '/'
    // A section's own page uses its search-friendly title ("Sheng
    // Dictionary: …"); the page's short title still names everything else.
    const sectionPage = section && section.path === pathname && section.key !== 'search'
    const fullTitle = isHome
      ? SITE.defaultTitle
      : `${(sectionPage ? section.title : title) || section?.title || SITE.defaultTitle} · ${SITE_NAME}`
    // Searches and other filtered views are not pages of their own.
    const noindex = isPrivatePath(pathname) || pathname === '/search'
    dropStaleStructuredData(pathname)
    applyMeta({
      title: fullTitle,
      description: clip(description || section?.description || SITE.description),
      canonical: noindex ? null : wordCanonical(pathname) ?? `${SITE.origin}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`,
      image: image || ogImageUrl(section?.key ?? 'home'),
      noindex,
      type: type ?? 'website',
    })
  }, [pathname, search, title, description, image, type])
}

// Search snippets show ~155 characters.
export function clip(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}
