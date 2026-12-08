import { Link } from 'react-router-dom'
import { priceLabel } from '../api/products'
import type { Product } from '../types/api'
import { WhatsAppOrderButton } from './WhatsAppOrderButton'
import { WishlistHeartButton } from './WishlistHeartButton'
import { ResizedImage } from './ResizedImage'

// `priority`: one of the first cards on screen. Those load at once, ahead of
// other requests, since the first photo is usually the page's largest paint.
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-line bg-surface">
      <Link to={`/products/${product.slug}`} className="block">
        <div className="aspect-square overflow-hidden bg-cream-deep">
          {product.image_urls[0] ? (
            <ResizedImage
              src={product.image_urls[0]}
              width={400}
              alt={product.name}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-tan">No image</div>
          )}
        </div>
        <div className="p-3">
          {product.brand && <p className="text-xs font-semibold uppercase tracking-wide text-tan">{product.brand}</p>}
          <h2 className="mt-0.5 truncate font-bold text-ink">{product.name}</h2>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-bold text-brand-600">{priceLabel(product)}</span>
            {!product.in_stock && <span className="text-xs font-semibold text-tan">Available to order</span>}
          </div>
        </div>
      </Link>
      <WishlistHeartButton product={product} className="absolute right-2 top-2" />

      <div className="flex gap-2 px-3 pb-3">
        <Link
          to={`/products/${product.slug}`}
          className="flex-1 rounded-full border-2 border-brand-500 py-1.5 text-center text-sm font-bold text-brand-600 transition-colors hover:bg-brand-cta hover:text-white"
        >
          View
        </Link>
        <WhatsAppOrderButton product={product} iconOnly className="h-9 w-9" />
      </div>
    </article>
  )
}
