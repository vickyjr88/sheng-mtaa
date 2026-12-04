import { Link } from 'react-router-dom'
import type { Sheng } from '../types/api'

export function ShengCard({ sheng }: { sheng: Sheng }) {
  const synonyms = sheng.synonyms?.trim()
  return (
    <Link
      to={`/shengs/${sheng.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <h3 className="text-lg font-black text-ink group-hover:text-brand-600">{sheng.word}</h3>
      <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{sheng.meaning}</p>
      {synonyms && <p className="mt-auto truncate pt-3 text-xs font-semibold text-tan">Also: {synonyms}</p>}
    </Link>
  )
}
