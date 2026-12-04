import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchOrderStatus, formatKes, payOrder, shopErrorMessage } from '../api/shop'
import { FormErrors } from '../components/FormField'
import { PaymentResult, primaryButtonClass, secondaryButtonClass } from '../components/PaymentResult'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

// Paystack can take a moment to confirm an M-Pesa payment; keep checking
// for about half a minute before saying it hasn't arrived.
const POLL_MS = 3000
const MAX_CHECKS = 10

export function CheckoutCompletePage() {
  usePageTitle('Order payment')
  const { user } = useAuth()
  const [params] = useSearchParams()
  const orderId = Number(params.get('order_id'))
  // State, not a ref: the last check often returns the same data, and the
  // page must still re-render to stop saying it's checking.
  const [checks, setChecks] = useState(0)
  const tracked = useRef(false)

  const status = useQuery({
    queryKey: ['order-status', orderId],
    queryFn: () => {
      setChecks((n) => n + 1)
      return fetchOrderStatus(orderId)
    },
    enabled: orderId > 0,
    refetchInterval: (query) =>
      query.state.data?.paid || query.state.data?.payment_status === 'failed' || checks >= MAX_CHECKS
        ? false
        : POLL_MS,
  })

  const retry = useMutation({
    mutationFn: () => payOrder(orderId),
    onSuccess: (payment) => window.location.assign(payment.authorization_url),
  })

  useEffect(() => {
    if (status.data?.paid && !tracked.current) {
      tracked.current = true
      trackEvent('purchase', { transaction_id: String(orderId), currency: 'KES', value: Number(status.data.total) })
    }
  }, [status.data, orderId])

  if (!(orderId > 0)) {
    return (
      <PaymentResult tone="failed" title="We couldn't tell which order this is">
        <p>If you paid, your order is safe. {user ? 'Check My orders.' : 'Contact us with your payment receipt.'}</p>
        {user && (
          <Link to="/orders" className={primaryButtonClass}>
            My orders
          </Link>
        )}
      </PaymentResult>
    )
  }

  if (status.isPending) return <Spinner />
  if (status.isError) {
    return (
      <PaymentResult tone="failed" title="We couldn't check this order">
        <p>{shopErrorMessage(status.error)}</p>
        <button type="button" onClick={() => void status.refetch()} className={primaryButtonClass}>
          Try again
        </button>
      </PaymentResult>
    )
  }

  const { data } = status
  if (data.paid) {
    return (
      <PaymentResult tone="success" title="Asante! Your order is confirmed">
        <p>
          We received {formatKes(data.total)} for order #{data.order_id}. We'll be in touch about delivery.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {user && (
            <Link to="/orders" className={primaryButtonClass}>
              My orders
            </Link>
          )}
          <Link to="/products" className={user ? secondaryButtonClass : primaryButtonClass}>
            Keep shopping
          </Link>
        </div>
      </PaymentResult>
    )
  }

  const stillChecking = data.payment_status !== 'failed' && checks < MAX_CHECKS
  if (stillChecking) {
    return (
      <PaymentResult tone="waiting" title="Confirming your payment…">
        <p>This usually takes a few seconds. Please keep this page open.</p>
      </PaymentResult>
    )
  }

  return (
    <PaymentResult
      tone={data.payment_status === 'failed' ? 'failed' : 'waiting'}
      title={data.payment_status === 'failed' ? 'The payment didn’t go through' : 'We haven’t received the payment yet'}
    >
      <p>Order #{data.order_id} is saved. You can pay {formatKes(data.total)} for it now.</p>
      {retry.isError && <FormErrors messages={[shopErrorMessage(retry.error)]} />}
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" disabled={retry.isPending} onClick={() => retry.mutate()} className={primaryButtonClass}>
          {retry.isPending ? 'Starting payment…' : 'Pay now'}
        </button>
        <button
          type="button"
          onClick={() => {
            setChecks(0)
            void status.refetch()
          }}
          className={secondaryButtonClass}
        >
          I've paid, check again
        </button>
      </div>
    </PaymentResult>
  )
}
