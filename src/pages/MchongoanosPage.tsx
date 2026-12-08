import { useInfiniteQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchMchongoanos, MCHONGOANOS_PAGE_SIZE } from '../api/mchongoanos'
import { ErrorMessage } from '../components/ErrorMessage'
import { MchongoanoCard } from '../components/MchongoanoCard'
import { SearchInput } from '../components/SearchInput'
import { PageHeader } from '../components/PageHeader'
import { SkeletonCards } from '../components/Skeleton'
import { Spinner } from '../components/Spinner'
import { useInfiniteScrollSentinel } from '../hooks/useInfiniteScrollSentinel'
import { usePageTitle } from '../hooks/usePageTitle'
import { useSearchTracking } from '../hooks/useSearchTracking'

export function MchongoanosPage() {
  // ?q= prefill, e.g. from the global search's "See all" link.
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  usePageTitle('Mchongoano')

  const { data, error, isPending, isFetchingNextPage, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['mchongoanos', query],
    queryFn: ({ pageParam }) => fetchMchongoanos(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.mchongoanos.length === MCHONGOANOS_PAGE_SIZE ? allPages.length + 1 : undefined,
  })

  const sentinelRef = useInfiniteScrollSentinel(() => fetchNextPage(), Boolean(hasNextPage))
  const mchongoanos = data?.pages.flatMap((page) => page.mchongoanos) ?? []
  useSearchTracking(query, isPending ? undefined : (data?.pages[0]?.pagination.count ?? 0), 'mchongoanos')

  return (
    <div>
      <PageHeader title="Mchongoano" subtitle="Playful roasts. Usichukulie personal.">
        <SearchInput value={query} onChange={setQuery} placeholder="Search Mchongoano…" />
      </PageHeader>
      {error && <ErrorMessage />}
      {isPending ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="columns-1 gap-3 sm:columns-2">
          {mchongoanos.map((mchongoano, index) => (
            <div key={mchongoano.id} ref={index === mchongoanos.length - 1 ? sentinelRef : undefined}>
              <MchongoanoCard mchongoano={mchongoano} />
            </div>
          ))}
        </div>
      )}
      {!isPending && !error && mchongoanos.length === 0 && (
        <p className="py-8 text-center text-sm text-tan">Hakuna kitu. Nothing matches your search.</p>
      )}
      {isFetchingNextPage && <Spinner />}
    </div>
  )
}
