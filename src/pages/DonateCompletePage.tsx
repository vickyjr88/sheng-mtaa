import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchDonationStatus, formatKes } from '../api/shop'
import { PaymentResult, primaryButtonClass, secondaryButtonClass } from '../components/PaymentResult'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

const POLL_MS = 3000
const MAX_CHECKS = 10

export function DonateCompletePage() {
  usePageTitle('Your donation')
  const [params] = useSearchParams()
  const reference = params.get('reference') ?? params.get('trxref') ?? ''
  // State, not a ref: the last check often returns the same data, and the
  // page must still re-render to stop saying it's checking.
  const [checks, setChecks] = useState(0)
  const tracked = useRef(false)

  const status = useQuery({
    queryKey: ['donation-status', reference],
    queryFn: () => {
      setChecks((n) => n + 1)
      return fetchDonationStatus(reference)
    },
    enabled: reference.length > 0,
    refetchInterval: (query) =>
      query.state.data?.paid || query.state.data?.payment_status === 'failed' || checks >= MAX_CHECKS
        ? false
        : POLL_MS,
  })

  useEffect(() => {
    if (status.data?.paid && !tracked.current) {
      tracked.current = true
      trackEvent('purchase', { transaction_id: reference, currency: 'KES', value: Number(status.data.amount), item_category: 'donation' })
    }
  }, [status.data, reference])

  if (reference && status.isPending) return <Spinner />

  if (status.data?.paid) {
    return (
      <PaymentResult tone="success" title="Asante sana!">
        <p>Your donation of {formatKes(status.data.amount)} came through. It helps keep Sheng Mtaa free for everyone.</p>
        <Link to="/" className={primaryButtonClass}>
          Back to Sheng Mtaa
        </Link>
      </PaymentResult>
    )
  }

  if (status.data && status.data.payment_status !== 'failed' && checks < MAX_CHECKS) {
    return (
      <PaymentResult tone="waiting" title="Confirming your donation…">
        <p>This usually takes a few seconds.</p>
      </PaymentResult>
    )
  }

  return (
    <PaymentResult tone="failed" title="We couldn’t confirm a donation">
      <p>If money left your account, it will show up shortly; otherwise you can try again.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/donate" className={primaryButtonClass}>
          Try again
        </Link>
        <Link to="/" className={secondaryButtonClass}>
          Home
        </Link>
      </div>
    </PaymentResult>
  )
}
