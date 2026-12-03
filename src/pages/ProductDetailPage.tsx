import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchProduct } from '../api/products'
import { CustomSizeToggle, WhatsAppOrderButton } from '../components/WhatsAppOrderButton'
import { ErrorMessage } from '../components/ErrorMessage'
import { ShareButton } from '../components/ShareButton'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { WishlistHeartButton } from '../components/WishlistHeartButton'

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [activeImage, setActiveImage] = useState(0)
  const [variantId, setVariantId] = useState<number | null>(null)
  const [size, setSize] = useState<string | null>(null)
  const [customSize, setCustomSize] = useState<string | null>(null)

  const { data: product, error, isPending } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProduct(slug!),
    enabled: Boolean(slug),
  })

  const variants = product?.variants ?? []
  const hasColorChoice = variants.some((v) => v.color)
  const activeVariant = variants.find((v) => v.id === variantId) ?? variants[0]
  const sizesForVariant = activeVariant?.sizes ?? []

  usePageTitle(product?.name)

  if (isPending) return <Spinner />
  if (error || !product) return <ErrorMessage />

  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-semibold text-tan hover:text-ink">
        &larr; Back
      </button>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-cream-deep">
            {product.image_urls[activeImage] ? (
              <img src={product.image_urls[activeImage]} alt={product.name} className="h-full w-full object-cover" />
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
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && <p className="text-sm font-semibold uppercase tracking-wide text-tan">{product.brand}</p>}
          <h1 className="mt-1 text-2xl font-black text-ink">{product.name}</h1>
          <p className="mt-2 text-2xl font-bold text-brand-600">{product.display_price}</p>
          <p className="mt-1 text-sm font-semibold text-ink-soft">
            {product.in_stock ? 'In stock' : 'Available to order'}
          </p>

          <p className="mt-4 text-sm text-ink-soft">{product.description}</p>
          <div className="mt-4">
            <ShareButton
              path={`/products/${product.slug}`}
              title={`${product.name} · Sheng Mtaa Shop`}
              text={`${product.name} - ${product.display_price}`}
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
                    }}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold ${
                      size === s && !customSize ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <CustomSizeToggle onCustomSize={setCustomSize} />
            </div>
          )}

          <WhatsAppOrderButton
            product={product}
            color={hasColorChoice ? activeVariant?.color : null}
            size={size}
            customSize={customSize}
            className="mt-6"
          />
        </div>
      </div>
    </div>
  )
}
