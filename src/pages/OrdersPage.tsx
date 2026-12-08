import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { fetchMyOrders, formatKes, payOrder, shopErrorMessage, type OrderSummary } from '../api/shop'
import { ErrorMessage } from '../components/ErrorMessage'
import { FormErrors } from '../components/FormField'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'

// Line items only come with a display string like "KSh 3000.0".
const amountOf = (display: string) => display.replace(/[^\d.]/g, '')

const dateFormat = new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })

function PaymentBadge({ order }: { order: OrderSummary }) {
  const [label, className] = order.paid
    ? ['Paid', 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300']
    : order.payment_status === 'failed'
      ? ['Payment failed', 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300']
      : ['Not paid', 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300']
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${className}`}>{label}</span>
}

function OrderCard({ order }: { order: OrderSummary }) {
  const pay = useMutation({
    mutationFn: () => payOrder(order.id),
    onSuccess: (payment) => window.location.assign(payment.authorization_url),
  })
  const cancelled = order.status === 'cancelled'

  return (
    <li className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-black text-ink">Order #{order.id}</p>
          <p className="text-xs text-tan">{dateFormat.format(new Date(order.created_at))}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PaymentBadge order={order} />
          <span className="rounded-full bg-cream-deep px-2.5 py-0.5 text-xs font-bold text-ink-soft">
            {order.display_status}
          </span>
        </div>
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {order.line_items.map((item, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span className="text-ink-soft">
              {item.quantity} × {item.product_name}
              {item.variant_details !== 'Standard' && <span className="text-tan"> · {item.variant_details}</span>}
            </span>
            <span className="shrink-0 text-ink">{formatKes(amountOf(item.display_total))}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <p className="text-sm text-ink-soft">
          Total <span className="font-black text-ink">{formatKes(order.total)}</span>
          {order.tracking_number && <span className="ml-3 text-xs text-tan">Tracking: {order.tracking_number}</span>}
        </p>
        {!order.paid && !cancelled && (
          <button
            type="button"
            disabled={pay.isPending}
            onClick={() => pay.mutate()}
            className="rounded-full bg-brand-cta px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:opacity-50"
          >
            {pay.isPending ? 'Starting payment…' : 'Pay now'}
          </button>
        )}
      </div>
      {pay.isError && (
        <div className="mt-3">
          <FormErrors messages={[shopErrorMessage(pay.error)]} />
        </div>
      )}
    </li>
  )
}

export function OrdersPage() {
  usePageTitle('My orders')
  const { user, loading } = useAuth()
  const orders = useQuery({ queryKey: ['my-orders', user?.id], queryFn: fetchMyOrders, enabled: Boolean(user) })

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/sign-in" replace />
  if (orders.isPending) return <Spinner />
  if (orders.isError) return <ErrorMessage />

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-ink">My orders</h1>
      {orders.data.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="text-ink-soft">You haven't ordered anything yet.</p>
          <Link to="/products" className="mt-3 inline-block font-semibold text-brand-600 hover:underline">
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.data.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}
    </div>
  )
}
