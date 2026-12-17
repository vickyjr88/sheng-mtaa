import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchRecentMchongoanos } from '../api/mchongoanos'
import { fetchProducts } from '../api/products'
import { formatKes } from '../api/shop'
import { fetchRecentRiengs } from '../api/riengs'
import { fetchRecentShengs, fetchWordOfTheDay } from '../api/shengs'
import { Icon } from '../components/Icons'
import { ResizedImage } from '../components/ResizedImage'
import { ShareButton } from '../components/ShareButton'
import { SkeletonCards } from '../components/Skeleton'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'

const dayFormat = new Intl.DateTimeFormat('en-KE', { weekday: 'long', day: 'numeric', month: 'long' })

function WordOfTheDayHero() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['word-of-the-day'],
    queryFn: fetchWordOfTheDay,
    staleTime: 60 * 60 * 1000,
  })

  return (
    // min-h reserves the room the loaded word takes, so the page below it
    // doesn't jump down when it arrives.
    <section className="relative min-h-[17rem] overflow-hidden rounded-3xl bg-gradient-to-br from-[#e58619] via-[#c8561c] to-[#0b7a70] p-6 text-white shadow-lg shadow-black/10 sm:p-8">
      {/* Matatu-art stripes in the corner. */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rotate-12 opacity-20">
        <div className="h-4 w-full rounded-full bg-white" />
        <div className="mt-4 h-4 w-full rounded-full bg-white" />
        <div className="mt-4 h-4 w-full rounded-full bg-white" />
      </div>
      <p className="text-xs font-black uppercase tracking-[0.2em] text-white/80">
        Neno la Siku · {dayFormat.format(data ? new Date(`${data.date}T12:00:00`) : new Date())}
      </p>
      {isPending && (
        <div className="mt-4 space-y-3">
          <div className="h-10 w-1/2 animate-pulse rounded-lg bg-white/25" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-white/20" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-white/20" />
          <div className="!mt-6 h-10 w-36 animate-pulse rounded-full bg-white/25" />
        </div>
      )}
      {isError && (
        <div className="mt-3">
          <h2 className="text-3xl font-black sm:text-4xl">Karibu Sheng Mtaa</h2>
          <p className="mt-2 max-w-xl text-white/90">The street dictionary of Nairobi, written by the mtaa.</p>
        </div>
      )}
      {data && (
        <>
          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{data.sheng.word}</h2>
          <p className="mt-3 max-w-2xl text-lg font-semibold text-white/95">{data.sheng.meaning}</p>
          {data.sheng.use?.trim() && (
            <p className="mt-3 max-w-2xl border-l-4 border-white/50 pl-3 italic text-white/90">“{data.sheng.use.trim()}”</p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to={`/shengs/${data.sheng.slug}`}
              className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#a85e10] transition-transform hover:-translate-y-0.5"
            >
              Open the word
            </Link>
            <div className="[&_button]:border-white/40 [&_button]:bg-white/10 [&_button]:text-white">
              <ShareButton
                path={`/shengs/${data.sheng.slug}`}
                title={`${data.sheng.word} · Neno la Siku`}
                text={`Neno la Siku: ${data.sheng.word} - ${data.sheng.meaning}`}
                contentType="Sheng"
                itemId={data.sheng.slug}
              />
            </div>
          </div>
        </>
      )}
    </section>
  )
}

function HomeSearch() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        const q = value.trim()
        if (q) navigate(`/search?q=${encodeURIComponent(q)}`)
      }}
      className="relative"
    >
      <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-tan" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tafuta neno… search any Sheng word"
        aria-label="Search Sheng Mtaa"
        className="w-full rounded-full border border-line bg-surface py-3.5 pl-11 pr-4 text-base text-ink shadow-sm placeholder:text-tan focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
    </form>
  )
}

function SectionHeader({ title, to, label }: { title: string; to: string; label: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-xl font-black text-ink">{title}</h2>
      <Link to={to} className="shrink-0 text-sm font-semibold text-brand-600 hover:text-brand-700">
        {label} →
      </Link>
    </div>
  )
}

function LatestShengs() {
  const { data, isPending } = useQuery({ queryKey: ['recent-shengs'], queryFn: fetchRecentShengs })
  return (
    <section>
      <SectionHeader title="Fresh Sheng" to="/shengs" label="Dictionary" />
      {isPending ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data?.slice(0, 6).map((s) => (
            <Link
              key={s.id}
              to={`/shengs/${s.slug}`}
              className="group rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <p className="text-lg font-black text-ink group-hover:text-brand-600">{s.word}</p>
              <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{s.meaning}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

function Quotes({ kind }: { kind: 'mchongoano' | 'rieng' }) {
  const mchongoano = kind === 'mchongoano'
  const { data, isPending } = useQuery({
    queryKey: mchongoano ? ['recent-mchongoanos'] : ['recent-riengs'],
    queryFn: mchongoano ? fetchRecentMchongoanos : fetchRecentRiengs,
  })
  const base = mchongoano ? '/mchongoanos' : '/riengs'

  return (
    <section>
      <SectionHeader title={mchongoano ? 'Mchongoano' : 'Riengs'} to={base} label="More" />
      <div className="rounded-2xl border border-line bg-surface p-2">
        {isPending ? (
          // Shaped like the four quotes that replace it: a jump in height
          // here would push everything below it down the page.
          <div role="status" aria-label="Loading" className="divide-y divide-line">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2 p-3 pl-10">
                <div className="skeleton h-3.5 w-full" />
                <div className="skeleton h-3.5 w-11/12" />
                <div className="skeleton h-3.5 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {data?.slice(0, 4).map((item) => (
              <li key={item.id}>
                <Link to={`${base}/${item.id}`} className="flex gap-3 rounded-xl p-3 hover:bg-cream-deep">
                  <span aria-hidden="true" className={`text-2xl leading-none ${mchongoano ? 'text-brand-500' : 'text-accent-500'}`}>
                    “
                  </span>
                  <span className="line-clamp-3 text-sm text-ink">{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function ShopStrip() {
  const { data } = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() })
  const products = data?.filter((p) => p.in_stock && p.image_urls[0]).slice(0, 8) ?? []
  if (products.length === 0) return null

  return (
    <section>
      <SectionHeader title="From the shop" to="/products" label="Shop all" />
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {products.map((p) => (
          <Link
            key={p.id}
            to={`/products/${p.slug}`}
            className="w-40 shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-surface sm:w-48"
          >
            <div className="aspect-square bg-cream-deep">
              <ResizedImage src={p.image_urls[0]} width={192} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-bold text-ink">{p.name}</p>
              <p className="text-sm font-semibold text-brand-600">{formatKes(p.price)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function ContributeBand() {
  const { user } = useAuth()
  return (
    <section className="grid gap-3 sm:grid-cols-2">
      <Link
        to={user ? '/submit' : '/sign-up'}
        className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:border-brand-300"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon name="plus" className="h-6 w-6" />
        </span>
        <span>
          <span className="block font-black text-ink">Una neno? Add it</span>
          <span className="text-sm text-ink-soft">Share a word, a mchongoano or a rieng with the mtaa.</span>
        </span>
      </Link>
      <Link
        to="/donate"
        className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent-500"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-500/10 text-2xl text-accent-600">
          ♥
        </span>
        <span>
          <span className="block font-black text-ink">Keep Sheng Mtaa free</span>
          <span className="text-sm text-ink-soft">Support us with M-Pesa or card.</span>
        </span>
      </Link>
    </section>
  )
}

export function HomePage() {
  usePageTitle()
  return (
    <div className="space-y-8">
      {/* The page's heading names the site; the word of the day below is a lower heading, since it changes daily. */}
      <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">Sheng Mtaa: Sheng dictionary and mchongoano</h1>
      <WordOfTheDayHero />
      <HomeSearch />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <LatestShengs />
        <div className="space-y-8">
          <Quotes kind="mchongoano" />
          <Quotes kind="rieng" />
        </div>
      </div>
      <ShopStrip />
      <ContributeBand />
    </div>
  )
}
