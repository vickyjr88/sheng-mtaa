import { useQuery } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { priceLabel } from '../api/products'
import { fetchWishlist } from '../api/wishlist'
import { useAuth } from '../contexts/AuthContext'
import { ErrorMessage } from '../components/ErrorMessage'
import { Spinner } from '../components/Spinner'
import { WhatsAppOrderButton } from '../components/WhatsAppOrderButton'
import { WishlistHeartButton } from '../components/WishlistHeartButton'
import { usePageTitle } from '../hooks/usePageTitle'
import { ResizedImage } from '../components/ResizedImage'

export function WishlistPage() {
  usePageTitle('Wishlist')
  const { user, loading: authLoading } = useAuth()

  const { data: items, error, isPending } = useQuery({
    queryKey: ['wishlist'],
    queryFn: fetchWishlist,
    enabled: Boolean(user),
  })

  if (authLoading) return <Spinner />
  if (!user) return <Navigate to="/sign-in" replace />

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <h1 className="mb-4 text-xl font-black text-ink">Your wishlist</h1>

      {error && <ErrorMessage />}
      {isPending && <Spinner />}

      {!isPending && items?.length === 0 && (
        <p className="py-8 text-center text-sm text-tan">
          Nothing saved yet.{' '}
          <Link to="/products" className="font-semibold text-brand-600 hover:text-brand-700">
            Browse products
          </Link>
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items?.map((item) => (
          <article key={item.id} className="group relative overflow-hidden rounded-2xl border border-line bg-surface">
            <Link to={`/products/${item.slug}`} className="block">
              <div className="aspect-square overflow-hidden bg-cream-deep">
                {item.image_url ? (
                  <ResizedImage
                    src={item.image_url}
                    width={400}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-tan">No image</div>
                )}
              </div>
              <div className="p-3">
                {item.brand && <p className="text-xs font-semibold uppercase tracking-wide text-tan">{item.brand}</p>}
                <h3 className="mt-0.5 truncate font-bold text-ink">{item.name}</h3>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-bold text-brand-600">{priceLabel(item)}</span>
                  {!item.in_stock && <span className="text-xs font-semibold text-tan">Available to order</span>}
                </div>
              </div>
            </Link>
            <WishlistHeartButton
              product={{ id: item.product_id, wishlisted: true }}
              className="absolute right-2 top-2"
            />
            <div className="flex gap-2 px-3 pb-3">
              <Link
                to={`/products/${item.slug}`}
                className="flex-1 rounded-full border-2 border-brand-500 py-1.5 text-center text-sm font-bold text-brand-600 transition-colors hover:bg-brand-cta hover:text-white"
              >
                View
              </Link>
              <WhatsAppOrderButton product={item} iconOnly className="h-9 w-9" />
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
