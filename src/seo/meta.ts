import seo from './sections.json'

export const SITE = seo.site
export type Section = (typeof seo.sections)[number]

// The section a path belongs to: /shengs/manzi → the Sheng dictionary.
export function sectionFor(pathname: string): Section | undefined {
  const first = `/${pathname.split('/')[1] ?? ''}`
  return seo.sections.find((s) => s.path === first)
}

export function isPrivatePath(pathname: string) {
  return seo.private.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

// Word pages exist on both shengmtaa.com and here; shengmtaa.com is the one search engines should index, so a word page here
// names it as canonical (and the app sitemap leaves words out). /shengs/ngwati → https://shengmtaa.com/shengs/ngwati.
export function wordCanonical(pathname: string): string | null {
  const match = pathname.match(/^\/shengs\/([^/]+)\/?$/)
  return match ? `${SITE.dictionaryOrigin}/shengs/${match[1]}` : null
}

export const ogImageUrl = (key: string) => `${SITE.origin}/og/${key}.jpg`

export interface PageMeta {
  title: string
  description: string
  canonical: string | null
  image: string
  noindex: boolean
  type: 'website' | 'article' | 'product'
}

function upsert(selector: string, create: () => HTMLElement, attr: string, value: string | null) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (value === null) {
    el?.remove()
    return
  }
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}

const metaTag = (key: 'name' | 'property', name: string) => () => {
  const el = document.createElement('meta')
  el.setAttribute(key, name)
  return el
}

// Keeps the head in step as the app navigates. The pre-rendered pages
// (scripts/prerender.mjs) start with the same tags for crawlers that do
// not run JavaScript.
export function applyMeta(meta: PageMeta) {
  document.title = meta.title
  const set = (key: 'name' | 'property', name: string, value: string | null) =>
    upsert(`meta[${key}="${name}"]`, metaTag(key, name), 'content', value)
  set('name', 'description', meta.description)
  set('name', 'robots', meta.noindex ? 'noindex, follow' : null)
  set('property', 'og:type', meta.type)
  set('property', 'og:title', meta.title)
  set('property', 'og:description', meta.description)
  set('property', 'og:image', meta.image)
  set('property', 'og:url', meta.canonical)
  upsert(
    'link[rel="canonical"]',
    () => Object.assign(document.createElement('link'), { rel: 'canonical' }),
    'href',
    meta.canonical,
  )
}

// A pre-rendered page carries structured data for the URL it was served
// at. Once the app moves to another page that data no longer applies.
const landingPath = typeof location === 'undefined' ? '' : location.pathname
export function dropStaleStructuredData(pathname: string) {
  if (pathname === landingPath) return
  document.head.querySelectorAll('script[data-seo]').forEach((el) => el.remove())
}
