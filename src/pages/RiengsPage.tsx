import { useInfiniteQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchRiengs, RIENGS_PAGE_SIZE } from '../api/riengs'
import { ErrorMessage } from '../components/ErrorMessage'
import { RiengCard } from '../components/RiengCard'
import { SearchInput } from '../components/SearchInput'
import { PageHeader } from '../components/PageHeader'
import { SkeletonCards } from '../components/Skeleton'
import { Spinner } from '../components/Spinner'
import { useInfiniteScrollSentinel } from '../hooks/useInfiniteScrollSentinel'
import { usePageTitle } from '../hooks/usePageTitle'
import { useSearchTracking } from '../hooks/useSearchTracking'

export function RiengsPage() {
  // ?q= prefill, e.g. from the global search's "See all" link.
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  usePageTitle('Rieng')

  const { data, error, isPending, isFetchingNextPage, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['riengs', query],
    queryFn: ({ pageParam }) => fetchRiengs(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.riengs.length === RIENGS_PAGE_SIZE ? allPages.length + 1 : undefined,
  })

  const sentinelRef = useInfiniteScrollSentinel(() => fetchNextPage(), Boolean(hasNextPage))
  const riengs = data?.pages.flatMap((page) => page.riengs) ?? []
  useSearchTracking(query, isPending ? undefined : (data?.pages[0]?.pagination.count ?? 0), 'riengs')

  return (
    <div>
      <PageHeader title="Riengs" subtitle="Lines and rhymes from the streets.">
        <SearchInput value={query} onChange={setQuery} placeholder="Search Rieng…" />
      </PageHeader>
      {error && <ErrorMessage />}
      {isPending ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="columns-1 gap-3 sm:columns-2">
          {riengs.map((rieng, index) => (
            <div key={rieng.id} ref={index === riengs.length - 1 ? sentinelRef : undefined}>
              <RiengCard rieng={rieng} />
            </div>
          ))}
        </div>
      )}
      {!isPending && !error && riengs.length === 0 && (
        <p className="py-8 text-center text-sm text-tan">Hakuna kitu. Nothing matches your search.</p>
      )}
      {isFetchingNextPage && <Spinner />}
    </div>
  )
}
