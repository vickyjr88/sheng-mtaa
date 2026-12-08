import { Link } from 'react-router-dom'
import type { Deal } from '../api/info'
import { ResizedImage } from './ResizedImage'

export function OfferBadge({ deal, className = '' }: { deal: Pick<Deal, 'on_offer' | 'offer_label'>; className?: string }) {
  if (!deal.on_offer) return null
  return (
    <span className={`rounded-full bg-brand-cta px-2.5 py-0.5 text-xs font-bold text-white ${className}`}>
      {deal.offer_label || 'Offer'}
    </span>
  )
}

export function DealCard({ deal, priority = false }: { deal: Deal; priority?: boolean }) {
  return (
    <Link
      to={`/deals/${deal.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <div className="aspect-square overflow-hidden bg-cream-deep">
        {deal.image_link ? (
          <ResizedImage
            src={deal.image_link}
            width={400}
            alt={deal.title}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-tan">No image</div>
        )}
      </div>
      <OfferBadge deal={deal} className="absolute left-2 top-2" />
      <div className="p-3">
        {deal.brand && <p className="text-xs font-semibold uppercase tracking-wide text-tan">{deal.brand}</p>}
        <h2 className="mt-0.5 truncate font-bold text-ink">{deal.title}</h2>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-brand-600">{deal.price}</span>
          {deal.was_price_formatted && <s className="text-xs text-tan">{deal.was_price_formatted}</s>}
          {!deal.in_stock && <span className="ml-auto text-xs font-semibold text-tan">Available to order</span>}
        </div>
      </div>
    </Link>
  )
}
