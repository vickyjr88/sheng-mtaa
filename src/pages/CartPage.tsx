import { Link } from 'react-router-dom'
import { formatKes } from '../api/shop'
import { useCart } from '../contexts/CartContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { ResizedImage } from '../components/ResizedImage'

export function CartPage() {
  usePageTitle('Your cart')
  const { items, subtotal, setQuantity, remove } = useCart()

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <h1 className="text-xl font-black text-ink">Your cart is empty</h1>
        <p className="mt-2 text-sm text-ink-soft">Find something you like in the shop.</p>
        <Link
          to="/products"
          className="mt-4 inline-block rounded-full bg-brand-cta px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-cta-hover"
        >
          Go to the shop
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-2xl font-black text-ink">Your cart</h1>
      <ul className="mt-4 divide-y divide-line">
        {items.map((item) => {
          const key = { variantId: item.variantId, size: item.size }
          const details = [item.color, item.size].filter(Boolean).join(' · ')
          return (
            <li key={`${item.variantId}-${item.size ?? ''}`} className="flex gap-4 py-4">
              <Link to={`/products/${item.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                {item.imageUrl && <ResizedImage src={item.imageUrl} width={96} alt="" className="h-full w-full object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${item.slug}`} className="font-bold text-ink hover:text-brand-600">
                  {item.name}
                </Link>
                {details && <p className="text-sm text-tan">{details}</p>}
                <p className="text-sm text-ink-soft">{formatKes(item.price)} each</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-line">
                    <button
                      type="button"
                      aria-label={`One less ${item.name}`}
                      disabled={item.quantity <= 1}
                      onClick={() => setQuantity(key, item.quantity - 1)}
                      className="h-8 w-8 rounded-full font-bold text-ink disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-ink" aria-label="Quantity">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`One more ${item.name}`}
                      disabled={item.quantity >= item.maxQuantity}
                      onClick={() => setQuantity(key, item.quantity + 1)}
                      className="h-8 w-8 rounded-full font-bold text-ink disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(key)}
                    className="text-sm font-semibold text-tan hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="shrink-0 font-bold text-ink">{formatKes(Number(item.price) * item.quantity)}</p>
            </li>
          )
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
        <div>
          <p className="text-sm text-ink-soft">Subtotal</p>
          <p className="text-xl font-black text-ink">{formatKes(subtotal)}</p>
          <p className="text-xs text-tan">Delivery is added at checkout.</p>
        </div>
        <Link
          to="/checkout"
          className="rounded-full bg-brand-cta px-8 py-3 font-bold text-white transition-colors hover:bg-brand-cta-hover"
        >
          Checkout
        </Link>
      </div>
    </div>
  )
}
