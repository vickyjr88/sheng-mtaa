import { useWishlistToggle } from '../hooks/useWishlistToggle'
import type { Product } from '../types/api'

type WishlistableProduct = Pick<Product, 'id' | 'wishlisted'>

export function WishlistHeartButton({
  product,
  className = '',
}: {
  product: WishlistableProduct
  className?: string
}) {
  const { toggle, isPending } = useWishlistToggle(product)

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle()
      }}
      disabled={isPending}
      aria-label={product.wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={product.wishlisted}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-lg shadow transition-transform hover:scale-105 disabled:opacity-60 ${className}`}
    >
      <span className={product.wishlisted ? 'text-brand-500' : 'text-ink-soft'}>{product.wishlisted ? '♥' : '♡'}</span>
    </button>
  )
}
