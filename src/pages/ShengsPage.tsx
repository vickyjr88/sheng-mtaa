import { useInfiniteQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchShengs, SHENGS_PAGE_SIZE } from '../api/shengs'
import { ErrorMessage } from '../components/ErrorMessage'
import { SearchInput } from '../components/SearchInput'
import { ShengCard } from '../components/ShengCard'
import { PageHeader } from '../components/PageHeader'
import { SkeletonCards } from '../components/Skeleton'
import { Spinner } from '../components/Spinner'
import { useInfiniteScrollSentinel } from '../hooks/useInfiniteScrollSentinel'
import { usePageTitle } from '../hooks/usePageTitle'
import { useSearchTracking } from '../hooks/useSearchTracking'

export function ShengsPage() {
  // ?q= prefill, e.g. from the global search's "See all" link.
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  usePageTitle('Sheng words')

  const { data, error, isPending, isFetchingNextPage, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['shengs', query],
    queryFn: ({ pageParam }) => fetchShengs(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.shengs.length === SHENGS_PAGE_SIZE ? allPages.length + 1 : undefined,
  })

  const sentinelRef = useInfiniteScrollSentinel(() => fetchNextPage(), Boolean(hasNextPage))
  const shengs = data?.pages.flatMap((page) => page.shengs) ?? []
  useSearchTracking(query, isPending ? undefined : (data?.pages[0]?.pagination.count ?? 0), 'shengs')

  return (
    <div>
      <PageHeader title="Sheng dictionary" subtitle="Every word, written and explained by the mtaa.">
        <SearchInput value={query} onChange={setQuery} placeholder="Search Sheng words…" />
      </PageHeader>
      {error && <ErrorMessage />}
      {isPending ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shengs.map((sheng, index) => (
            <div key={sheng.id} ref={index === shengs.length - 1 ? sentinelRef : undefined}>
              <ShengCard sheng={sheng} />
            </div>
          ))}
        </div>
      )}
      {!isPending && !error && shengs.length === 0 && (
        <p className="py-8 text-center text-sm text-tan">Hakuna kitu. Nothing matches your search.</p>
      )}
      {isFetchingNextPage && <Spinner />}
    </div>
  )
}
