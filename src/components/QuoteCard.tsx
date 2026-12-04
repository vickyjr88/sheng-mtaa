import { Link } from 'react-router-dom'

// Mchongoano and riengs: one line of text, shown like a quote.
export function QuoteCard({ to, text, accent }: { to: string; text: string; accent: 'brand' | 'accent' }) {
  return (
    <Link
      to={to}
      className="group mb-3 flex break-inside-avoid gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <span
        aria-hidden="true"
        className={`font-serif text-4xl leading-none ${accent === 'brand' ? 'text-brand-500' : 'text-accent-500'}`}
      >
        “
      </span>
      <p className="pt-1 text-[15px] leading-relaxed text-ink group-hover:text-ink">{text}</p>
    </Link>
  )
}
