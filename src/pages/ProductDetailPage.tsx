import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchProduct, priceLabel } from '../api/products'
import { CustomSizeToggle, WhatsAppOrderButton } from '../components/WhatsAppOrderButton'
import { ErrorMessage } from '../components/ErrorMessage'
import { ShareButton } from '../components/ShareButton'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { productDescription, productTitle } from '../seo/describe'
import { WishlistHeartButton } from '../components/WishlistHeartButton'
import { useCart } from '../contexts/CartContext'
import { trackEvent } from '../lib/analytics'
import { ResizedImage } from '../components/ResizedImage'


// The most of one item the quantity picker offers.
const MAX_ORDER_QUANTITY = 10
export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [activeImage, setActiveImage] = useState(0)
  const [variantId, setVariantId] = useState<number | null>(null)
  const [size, setSize] = useState<string | null>(null)
  const [customSize, setCustomSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [sizeMissing, setSizeMissing] = useState(false)
  const cart = useCart()

  const { data: product, error, isPending } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProduct(slug!),
    enabled: Boolean(slug),
  })

  const variants = product?.variants ?? []
  const hasColorChoice = variants.some((v) => v.color)
  const activeVariant = variants.find((v) => v.id === variantId) ?? variants[0]
  const sizesForVariant = activeVariant?.sizes ?? []
  const stock = activeVariant?.stock_quantity ?? 0
  // Items out of stock are still orderable (sourced on demand), so the
  // quantity cap no longer depends on stock.
  const maxQuantity = Math.max(stock, MAX_ORDER_QUANTITY)
  const chosenSize = customSize?.trim() || size

  usePageTitle(product ? productTitle(product) : null, {
    description: product ? productDescription(product) : null,
    image: product?.image_urls[0],
    type: 'product',
  })

  if (isPending) return <Spinner />
  if (error || !product) return <ErrorMessage />

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-semibold text-tan hover:text-ink">
        &larr; Back
      </button>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-cream-deep">
            {product.image_urls[activeImage] ? (
              <ResizedImage src={product.image_urls[activeImage]} width={640} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-tan">No image</div>
            )}
            <WishlistHeartButton product={product} className="absolute right-3 top-3" />
          </div>
          {product.image_urls.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.image_urls.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    index === activeImage ? 'border-brand-500' : 'border-line'
                  }`}
                >
                  <ResizedImage src={url} width={64} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && <p className="text-sm font-semibold uppercase tracking-wide text-tan">{product.brand}</p>}
          <h1 className="mt-1 text-2xl font-black text-ink">{product.name}</h1>
          <p className="mt-2 text-2xl font-bold text-brand-600">{priceLabel(product)}</p>
          <p className="mt-1 text-sm font-semibold text-ink-soft">
            {product.in_stock ? 'In stock' : 'Available to order'}
          </p>

          <p className="mt-4 text-sm text-ink-soft">{product.description}</p>
          <div className="mt-4">
            <ShareButton
              path={`/products/${product.slug}`}
              title={`${product.name} · Sheng Mtaa Shop`}
              text={`${product.name} - ${priceLabel(product)}`}
              contentType="Product"
              itemId={product.slug}
            />
          </div>

          {hasColorChoice && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-ink">Colour</p>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setVariantId(variant.id)
                      setSize(null)
                      setCustomSize(null)
                      setQuantity(1)
                      setAdded(false)
                    }}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold ${
                      activeVariant?.id === variant.id
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-line text-ink-soft'
                    }`}
                  >
                    {variant.color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sizesForVariant.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-ink">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizesForVariant.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s)
                      setCustomSize(null)
                      setSizeMissing(false)
                      setAdded(false)
                    }}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold ${
                      size === s && !customSize ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <CustomSizeToggle
                onCustomSize={(value) => {
                  setCustomSize(value)
                  setSizeMissing(false)
                  setAdded(false)
                }}
              />
              {sizeMissing && (
                <p role="alert" className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">
                  Pick a size first.
                </p>
              )}
            </div>
          )}

          {activeVariant && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                Qty
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="rounded-xl border border-line bg-surface px-3 py-2.5 text-ink focus:border-brand-500 focus:outline-none"
                >
                  {Array.from({ length: Math.min(maxQuantity, MAX_ORDER_QUANTITY) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => {
                  if (sizesForVariant.length > 0 && !chosenSize) {
                    setSizeMissing(true)
                    return
                  }
                  cart.add({
                    variantId: activeVariant.id,
                    slug: product.slug,
                    name: product.name,
                    price: product.price,
                    imageUrl: product.image_urls[0] ?? null,
                    color: activeVariant.color,
                    size: chosenSize ?? null,
                    quantity,
                    maxQuantity,
                  })
                  setAdded(true)
                  trackEvent('add_to_cart', {
                    currency: 'KES',
                    value: Number(product.price) * quantity,
                    items: [{ item_id: product.slug, item_name: product.name, quantity }],
                  })
                }}
                className="flex-1 rounded-full bg-brand-cta px-6 py-3 font-bold text-white transition-colors hover:bg-brand-cta-hover"
              >
                Add to cart
              </button>
              {stock === 0 && (
                <p className="w-full text-sm text-ink-soft">
                  Available to order: we'll confirm the delivery time after you order.
                </p>
              )}
              {added && (
                <p role="status" className="w-full text-sm font-semibold text-ink-soft">
                  Added to your cart.{' '}
                  <Link to="/cart" className="text-brand-600 hover:underline">
                    View cart
                  </Link>
                </p>
              )}
            </div>
          )}

          <WhatsAppOrderButton
            product={product}
            color={hasColorChoice ? activeVariant?.color : null}
            size={size}
            customSize={customSize}
            className={activeVariant ? 'mt-3' : 'mt-6'}
          />
        </div>
      </div>
    </div>
  )
}
