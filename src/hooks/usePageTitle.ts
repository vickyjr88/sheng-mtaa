import { useEffect } from 'react'

export const SITE_NAME = 'Sheng Mtaa'
const DEFAULT_TITLE = 'Sheng Mtaa: Learn Sheng & Mchongoano'

// Sets document.title for the current page ("Mathe · Sheng Mtaa"); pass
// nothing (e.g. while data loads) to show the default site title.
export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE
  }, [title])
}

// Shortens free text (a mchongoano, a rieng) for use as a page title.
export function titleFromText(text: string | null | undefined, max = 60) {
  if (!text) return null
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}
