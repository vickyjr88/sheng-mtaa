import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { fetchProductCategories, fetchProducts } from '../api/products'
import { ErrorMessage } from '../components/ErrorMessage'
import { ProductCard } from '../components/ProductCard'
import { SearchInput } from '../components/SearchInput'
import { PageHeader } from '../components/PageHeader'
import { SkeletonTiles } from '../components/Skeleton'
import { Spinner } from '../components/Spinner'
import { useClientPagination } from '../hooks/useClientPagination'
import { useInfiniteScrollSentinel } from '../hooks/useInfiniteScrollSentinel'
import { usePageTitle } from '../hooks/usePageTitle'

const PAGE_SIZE = 24

export function ProductsPage() {
  usePageTitle('Shop')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  const { data: products, error, isPending } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(),
  })

  const { data: categories } = useQuery({
    queryKey: ['product-categories'],
    queryFn: fetchProductCategories,
  })

  const filtered = useMemo(() => {
    if (!products) return []
    const term = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = !category || product.category_slug === category
      const matchesQuery =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.brand?.toLowerCase().includes(term) ||
        product.category_name?.toLowerCase().includes(term)
      return matchesCategory && matchesQuery
    })
  }, [products, query, category])

  const { visibleItems, hasMore, showMore } = useClientPagination(filtered, PAGE_SIZE)
  const sentinelRef = useInfiniteScrollSentinel(showMore, hasMore)

  return (
    <div>
      <PageHeader title="Shop" subtitle="Kicks and fits, paid with M-Pesa or card and delivered to you." />
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row">
        <div className="flex-1">
          <SearchInput value={query} onChange={setQuery} placeholder="Search products…" />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
          className="rounded-full border border-line bg-surface px-4 py-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c.product_count})
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorMessage />}
      {isPending && (
        <div className="mt-4">
          <SkeletonTiles />
        </div>
      )}

      {!isPending && filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-tan">No products match your search.</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {visibleItems.map((product, index) => (
          <div key={product.id} ref={index === visibleItems.length - 1 ? sentinelRef : undefined}>
            <ProductCard product={product} priority={index < 4} />
          </div>
        ))}
      </div>
      {hasMore && <Spinner />}
    </div>
  )
}
