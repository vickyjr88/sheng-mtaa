import { useEffect, useRef } from 'react'
import { trackEvent } from '../lib/analytics'

// Searches update as people type, so a GA 'search' event per keystroke would
// fill the Search terms report with fragments ("mv", "mvul"). This sends one
// event once a term has stood still for SETTLE_MS and its results are in,
// with how many results it found - so searches that find nothing show up.
const SETTLE_MS = 1500

export type SearchSection = 'all' | 'shengs' | 'mchongoanos' | 'riengs'

export function useSearchTracking(term: string, resultsCount: number | undefined, section: SearchSection) {
  const lastSent = useRef<string | null>(null)
  const clean = term.trim().toLowerCase()

  useEffect(() => {
    if (clean.length < 2 || resultsCount === undefined) return
    const key = `${section}:${clean}`
    if (key === lastSent.current) return
    const timer = setTimeout(() => {
      lastSent.current = key
      trackEvent('search', { search_term: clean, results_count: resultsCount, search_section: section })
      if (resultsCount === 0) trackEvent('search_no_results', { search_term: clean, search_section: section })
    }, SETTLE_MS)
    return () => clearTimeout(timer)
  }, [clean, resultsCount, section])
}

// For a click on a search result: which term led to which item.
export function trackSearchResultClick(term: string, contentType: string, itemId: string | number) {
  trackEvent('select_content', { content_type: contentType, item_id: String(itemId), search_term: term.trim().toLowerCase() })
}
