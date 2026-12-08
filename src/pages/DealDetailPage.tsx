import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchDeal } from '../api/info'
import { OfferBadge } from '../components/DealCard'
import { ErrorMessage } from '../components/ErrorMessage'
import { ShareButton } from '../components/ShareButton'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { dealDescription, dealTitle } from '../seo/describe'
import { trackEvent } from '../lib/analytics'
import { ResizedImage } from '../components/ResizedImage'

export function DealDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [activeImage, setActiveImage] = useState(0)
  const { data: deal, error, isPending } = useQuery({
    queryKey: ['deal', slug],
    queryFn: () => fetchDeal(slug!),
    retry: (count, err) => !(isAxiosError(err) && err.response?.status === 404) && count < 2,
  })

  usePageTitle(deal ? dealTitle(deal) : 'Deal', {
    description: deal ? dealDescription(deal) : null,
    image: deal?.image_urls[0] ?? deal?.image_link,
    type: 'product',
  })
  // "You might also like" opens another deal on this same page.
  useEffect(() => setActiveImage(0), [slug])

  if (isPending) return <Spinner />
  if (isAxiosError(error) && error.response?.status === 404) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="text-ink-soft">This deal is no longer available.</p>
        <Link to="/deals" className="mt-3 inline-block font-semibold text-brand-600 hover:underline">
          See all deals
        </Link>
      </div>
    )
  }
  if (error || !deal) return <ErrorMessage />

  const images = deal.image_urls.length ? deal.image_urls : deal.image_link ? [deal.image_link] : []
  const outbound = (where: string) =>
    trackEvent('select_promotion', { promotion_id: deal.slug, promotion_name: deal.title, creative_slot: where })

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-semibold text-tan hover:text-ink">
        &larr; Back
      </button>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-cream-deep">
            {images[activeImage] ? (
              <ResizedImage src={images[activeImage]} width={640} alt={deal.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-tan">No image</div>
            )}
            <OfferBadge deal={deal} className="absolute left-3 top-3" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  aria-label={`Image ${index + 1}`}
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
          {deal.brand && <p className="text-sm font-semibold uppercase tracking-wide text-tan">{deal.brand}</p>}
          <h1 className="mt-1 text-2xl font-black text-ink">{deal.title}</h1>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-brand-600">{deal.price}</span>
            {deal.was_price_formatted && <s className="text-tan">{deal.was_price_formatted}</s>}
          </p>
          {deal.sizes_in_stock.length > 0 ? (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-ink">Sizes in stock</p>
              <div className="flex flex-wrap gap-2">
                {deal.sizes_in_stock.map((size) => (
                  <span key={size} className="rounded-full border border-line px-3 py-1 text-sm text-ink-soft">
                    {size}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm font-semibold text-ink-soft">{deal.in_stock ? 'In stock' : 'Available to order'}</p>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={deal.link}
              target="_blank"
              rel="noreferrer"
              onClick={() => outbound('shop')}
              className="rounded-full bg-brand-cta px-6 py-3 text-center font-bold text-white transition-colors hover:bg-brand-cta-hover"
            >
              Buy on Drip Emporium
            </a>
            {deal.whatsapp_link && (
              <a
                href={deal.whatsapp_link}
                target="_blank"
                rel="noreferrer"
                onClick={() => outbound('whatsapp')}
                className="rounded-full bg-[#25D366] px-6 py-3 text-center font-bold text-white transition-colors hover:bg-[#1ebe5b]"
              >
                Ask on WhatsApp
              </a>
            )}
            <ShareButton
              path={`/deals/${deal.slug}`}
              title={`${deal.title} · Sheng Mtaa Deals`}
              text={`${deal.title} - ${deal.price}`}
              contentType="Deal"
              itemId={deal.slug}
            />
          </div>

          {deal.description && <p className="mt-6 whitespace-pre-line text-sm text-ink-soft">{deal.description}</p>}
        </div>
      </div>

      {deal.related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-black text-ink">You might also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {deal.related.slice(0, 4).map((r) => (
              <Link key={r.id} to={`/deals/${r.slug}`} className="overflow-hidden rounded-xl border border-line">
                <div className="aspect-square bg-cream-deep">
                  {r.image_link && <ResizedImage src={r.image_link} width={240} alt="" loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="p-2">
                  <p className="truncate text-sm font-bold text-ink">{r.title}</p>
                  <p className="text-sm text-brand-600">{r.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
