import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchRecentMchongoanos } from '../api/mchongoanos'
import { fetchRecentRiengs } from '../api/riengs'
import { fetchRecentShengs } from '../api/shengs'
import { SkeletonLines } from './Skeleton'

const TABS = ['Sheng', 'Mchongoano', 'Riengs'] as const
type Tab = (typeof TABS)[number]

function Items({ tab }: { tab: Tab }) {
  const shengs = useQuery({ queryKey: ['recent-shengs'], queryFn: fetchRecentShengs, enabled: tab === 'Sheng' })
  const mchongoanos = useQuery({
    queryKey: ['recent-mchongoanos'],
    queryFn: fetchRecentMchongoanos,
    enabled: tab === 'Mchongoano',
  })
  const riengs = useQuery({ queryKey: ['recent-riengs'], queryFn: fetchRecentRiengs, enabled: tab === 'Riengs' })

  const active = tab === 'Sheng' ? shengs : tab === 'Mchongoano' ? mchongoanos : riengs
  if (active.isPending) return <SkeletonLines count={5} />
  if (active.isError) return <p className="py-3 text-sm text-tan">Couldn't load this right now.</p>

  const items =
    tab === 'Sheng'
      ? (shengs.data ?? []).slice(0, 6).map((s) => ({ key: s.id, to: `/shengs/${s.slug}`, title: s.word, sub: s.meaning }))
      : tab === 'Mchongoano'
        ? (mchongoanos.data ?? []).slice(0, 6).map((m) => ({ key: m.id, to: `/mchongoanos/${m.id}`, title: m.text, sub: null }))
        : (riengs.data ?? []).slice(0, 6).map((r) => ({ key: r.id, to: `/riengs/${r.id}`, title: r.text, sub: null }))

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.key}>
          <Link to={item.to} className="block py-2.5 hover:text-brand-600">
            <p className={`text-sm text-ink ${item.sub ? 'font-bold' : 'line-clamp-2'}`}>{item.title}</p>
            {item.sub && <p className="line-clamp-1 text-xs text-tan">{item.sub}</p>}
          </Link>
        </li>
      ))}
    </ul>
  )
}

// Desktop side rail: what's new across the three collections.
export function FreshRail() {
  const [tab, setTab] = useState<Tab>('Sheng')
  const to = tab === 'Sheng' ? '/shengs' : tab === 'Mchongoano' ? '/mchongoanos' : '/riengs'

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-sm font-black uppercase tracking-wider text-tan">Fresh on the mtaa</h2>
      <div role="tablist" className="mt-3 flex gap-1 rounded-full bg-cream-deep p-1">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full px-2 py-1 text-xs font-bold transition-colors ${
              tab === t ? 'bg-surface text-ink shadow-sm' : 'text-tan hover:text-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="mt-2">
        <Items tab={tab} />
      </div>
      <Link to={to} className="mt-1 inline-block text-sm font-semibold text-brand-600 hover:text-brand-700">
        See all {tab === 'Sheng' ? 'Sheng words' : tab.toLowerCase()} →
      </Link>
    </section>
  )
}
