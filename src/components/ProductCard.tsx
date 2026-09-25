import { Link } from 'react-router-dom'
import type { Product } from '../types/api'
import { WishlistHeartButton } from './WishlistHeartButton'

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-line bg-white">
      <Link to={`/products/${product.slug}`} className="block">
        <div className="aspect-square overflow-hidden bg-cream-deep">
          {product.image_urls[0] ? (
            <img
              src={product.image_urls[0]}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-tan">No image</div>
          )}
        </div>
        <div className="p-3">
          {product.brand && <p className="text-xs font-semibold uppercase tracking-wide text-tan">{product.brand}</p>}
          <h3 className="mt-0.5 truncate font-bold text-ink">{product.name}</h3>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-bold text-brand-600">{product.display_price}</span>
            {!product.in_stock && <span className="text-xs font-semibold text-tan">Out of stock</span>}
          </div>
        </div>
      </Link>
      <WishlistHeartButton product={product} className="absolute right-2 top-2" />
    </article>
  )
}
