import { useEffect, useState } from 'react'

// Reveals `items` in chunks of `pageSize` as the user scrolls, for lists the
// API returns in full with no server-side pagination (e.g. products: 144
// rows, one request). Resets to the first page whenever the underlying
// list identity changes (a new search/filter), not on every render.
export function useClientPagination<T>(items: T[], pageSize: number) {
  const [visibleCount, setVisibleCount] = useState(pageSize)

  useEffect(() => {
    setVisibleCount(pageSize)
  }, [items, pageSize])

  return {
    visibleItems: items.slice(0, visibleCount),
    hasMore: visibleCount < items.length,
    showMore: () => setVisibleCount((count) => count + pageSize),
  }
}
