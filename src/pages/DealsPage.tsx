import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { fetchDealCategories, fetchDeals } from '../api/info'
import { DealCard } from '../components/DealCard'
import { ErrorMessage } from '../components/ErrorMessage'
import { SearchInput } from '../components/SearchInput'
import { PageHeader } from '../components/PageHeader'
import { SkeletonTiles } from '../components/Skeleton'
import { Spinner } from '../components/Spinner'
import { useClientPagination } from '../hooks/useClientPagination'
import { useInfiniteScrollSentinel } from '../hooks/useInfiniteScrollSentinel'
import { usePageTitle } from '../hooks/usePageTitle'

const PAGE_SIZE = 24

// Deals come live from our partner shop, Drip Emporium; buying happens on
// their site or on WhatsApp.
export function DealsPage() {
  usePageTitle('Deals')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [offersOnly, setOffersOnly] = useState(false)

  const deals = useQuery({ queryKey: ['deals'], queryFn: fetchDeals })
  const categories = useQuery({ queryKey: ['deal-categories'], queryFn: fetchDealCategories })
  const anyOffers = deals.data?.some((d) => d.on_offer) ?? false

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (deals.data ?? []).filter(
      (d) =>
        (!category || d.category?.slug === category) &&
        (!offersOnly || d.on_offer) &&
        (!term || d.title.toLowerCase().includes(term) || d.brand?.toLowerCase().includes(term)),
    )
  }, [deals.data, query, category, offersOnly])

  const { visibleItems, hasMore, showMore } = useClientPagination(filtered, PAGE_SIZE)
  const sentinelRef = useInfiniteScrollSentinel(showMore, hasMore)

  return (
    <div>
      <PageHeader title="Deals" subtitle="Fresh kicks from our partner shop, Drip Emporium in Nairobi CBD." />
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchInput value={query} onChange={setQuery} placeholder="Search deals…" />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
          className="rounded-full border border-line bg-surface px-4 py-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        >
          <option value="">All categories</option>
          {categories.data?.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c.product_count})
            </option>
          ))}
        </select>
        {anyOffers && (
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" checked={offersOnly} onChange={(e) => setOffersOnly(e.target.checked)} />
            On offer
          </label>
        )}
      </div>

      {deals.isError && <ErrorMessage />}
      {deals.isPending && (
        <div className="mt-4">
          <SkeletonTiles />
        </div>
      )}
      {deals.isSuccess && filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-tan">No deals match your search.</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {visibleItems.map((deal, index) => (
          <div key={deal.id} ref={index === visibleItems.length - 1 ? sentinelRef : undefined}>
            <DealCard deal={deal} priority={index < 4} />
          </div>
        ))}
      </div>
      {hasMore && <Spinner />}
    </div>
  )
}
