import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchSearch, SEARCH_MIN_LENGTH } from '../api/search'
import { ErrorMessage } from '../components/ErrorMessage'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackSearchResultClick, useSearchTracking } from '../hooks/useSearchTracking'

const DEBOUNCE_MS = 300

function Group({
  title,
  count,
  seeAllTo,
  children,
}: {
  title: string
  count: number
  seeAllTo: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 className="text-base font-black text-ink">
          {title} <span className="text-sm font-semibold text-tan">({count})</span>
        </h2>
        {count > 0 && (
          <Link to={seeAllTo} className="text-sm font-semibold text-brand-600 hover:underline">
            See all
          </Link>
        )}
      </div>
      {count === 0 ? <p className="text-sm text-tan">No matches.</p> : <ul className="divide-y divide-line">{children}</ul>}
    </section>
  )
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  // The URL (?q=) is the settled query: shareable, and back/forward work.
  const query = (searchParams.get('q') ?? '').trim()
  const ready = query.length >= SEARCH_MIN_LENGTH
  const [input, setInput] = useState(query)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // When the URL changes from outside the box (back/forward), show it there.
  const [shownQuery, setShownQuery] = useState(query)
  if (query !== shownQuery) {
    setShownQuery(query)
    if (input.trim() !== query) setInput(query)
  }

  useEffect(() => () => clearTimeout(debounceRef.current), [])

  const updateQuery = (value: string, delay: number) => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const next = value.trim()
      // Replace, so typing does not fill the back-button history.
      setSearchParams(next ? { q: next } : {}, { replace: true })
    }, delay)
  }

  usePageTitle(query ? `Search: ${query}` : 'Search')

  const { data, error, isFetching } = useQuery({
    queryKey: ['search', query],
    queryFn: () => fetchSearch(query),
    enabled: ready,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })

  const seeAll = (path: string) => `${path}?q=${encodeURIComponent(query)}`
  const results = ready ? data : undefined
  const total = results ? results.counts.shengs + results.counts.mchongoanos + results.counts.riengs : 0
  // Only once the results shown are this query's, not the previous one's.
  useSearchTracking(query, results && results.query === query ? total : undefined, 'all')

  return (
    <div className="space-y-4">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          updateQuery(input, 0)
          inputRef.current?.blur()
        }}
        className="rounded-2xl border border-line bg-surface p-4"
      >
        <label htmlFor="global-search" className="mb-2 block text-xl font-black text-ink">
          Search Sheng Mtaa
        </label>
        <input
          id="global-search"
          ref={inputRef}
          type="search"
          autoFocus
          autoComplete="off"
          value={input}
          onChange={(event) => {
            setInput(event.target.value)
            updateQuery(event.target.value, DEBOUNCE_MS)
          }}
          placeholder="Search words, mchongoano and riengs…"
          className="w-full rounded-full border border-line bg-surface px-5 py-3 text-base text-ink placeholder:text-tan focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
        {!ready && (
          <p className="mt-2 text-sm text-tan">Type at least {SEARCH_MIN_LENGTH} letters to search everything at once.</p>
        )}
      </form>

      {ready && error && <ErrorMessage />}
      {ready && !results && isFetching && <Spinner />}

      {results && (
        <>
          {total === 0 && (
            <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-ink-soft">
              Hakuna kitu! Nothing matches “{results.query}”.
            </p>
          )}
          <Group title="Sheng" count={results.counts.shengs} seeAllTo={seeAll('/shengs')}>
            {results.shengs.map((sheng) => (
              <li key={sheng.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to={`/shengs/${sheng.slug}`}
                  onClick={() => trackSearchResultClick(query, 'sheng', sheng.slug)}
                  className="font-bold text-ink hover:text-brand-600"
                >
                  {sheng.word}
                </Link>
                <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{sheng.meaning}</p>
              </li>
            ))}
          </Group>
          <Group title="Mchongoano" count={results.counts.mchongoanos} seeAllTo={seeAll('/mchongoanos')}>
            {results.mchongoanos.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to={`/mchongoanos/${item.id}`}
                  onClick={() => trackSearchResultClick(query, 'mchongoano', item.id)}
                  className="line-clamp-2 text-sm text-ink-soft hover:text-brand-600"
                >
                  {item.text}
                </Link>
              </li>
            ))}
          </Group>
          <Group title="Rieng" count={results.counts.riengs} seeAllTo={seeAll('/riengs')}>
            {results.riengs.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to={`/riengs/${item.id}`}
                  onClick={() => trackSearchResultClick(query, 'rieng', item.id)}
                  className="line-clamp-2 text-sm text-ink-soft hover:text-brand-600"
                >
                  {item.text}
                </Link>
              </li>
            ))}
          </Group>
        </>
      )}
    </div>
  )
}
