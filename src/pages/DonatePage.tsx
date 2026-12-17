import { useMutation } from '@tanstack/react-query'
import { useEffect, useId, useState } from 'react'
import { formatKes, shopErrorMessage, startDonation } from '../api/shop'
import { FormErrors, TextField } from '../components/FormField'
import { Spinner } from '../components/Spinner'
import { Turnstile } from '../components/Turnstile'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

const PRESETS = [50, 100, 500, 1000]
const MIN_AMOUNT = 10
const MAX_AMOUNT = 1_000_000

export function DonatePage() {
  usePageTitle('Support Sheng Mtaa')
  const { user } = useAuth()
  const otherId = useId()
  const [preset, setPreset] = useState<number | null>(100)
  const [other, setOther] = useState('')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    if (user) setEmail((e) => e || user.email)
  }, [user])

  const amount = preset ?? Math.floor(Number(other))
  const valid = amount >= MIN_AMOUNT && amount <= MAX_AMOUNT && email.trim().length > 0

  const donation = useMutation({
    mutationFn: () => startDonation(amount, email.trim(), token ?? ''),
    onSuccess: (payment) => {
      trackEvent('begin_checkout', { currency: 'KES', value: amount, item_category: 'donation' })
      window.location.assign(payment.authorization_url)
    },
    // A token works once: get a fresh one before the next try.
    onError: () => setResetKey((k) => k + 1),
  })

  if (donation.isSuccess) return <Spinner />

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-2xl font-black text-ink">Support Sheng Mtaa</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Sheng Mtaa is free for everyone. A small donation keeps the dictionary growing and the servers running.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid && token) donation.mutate()
        }}
        className="mt-5 space-y-4"
      >
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Amount</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRESETS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={preset === value}
                onClick={() => setPreset(value)}
                className={`rounded-xl border-2 py-3 text-sm font-bold transition-colors ${
                  preset === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft hover:border-brand-500'
                }`}
              >
                {formatKes(value)}
              </button>
            ))}
          </div>
          <label htmlFor={otherId} className="mt-3 block text-sm text-ink-soft">
            Or another amount (KSh)
          </label>
          <input
            id={otherId}
            type="number"
            inputMode="numeric"
            min={MIN_AMOUNT}
            max={MAX_AMOUNT}
            step={1}
            value={other}
            onFocus={() => setPreset(null)}
            onChange={(e) => {
              setPreset(null)
              setOther(e.target.value)
            }}
            placeholder="e.g. 250"
            className="mt-1 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-tan focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </fieldset>
        <TextField
          label="Email for your receipt"
          type="email"
          value={email}
          onChange={setEmail}
          required
          autoComplete="email"
        />
        <Turnstile action="donate" onToken={setToken} resetKey={resetKey} />
        {donation.isError && <FormErrors messages={[shopErrorMessage(donation.error, 'We could not start the payment.')]} />}
        <button
          type="submit"
          disabled={!valid || !token || donation.isPending}
          className="w-full rounded-full bg-brand-cta px-6 py-3 font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {donation.isPending ? 'Starting payment…' : valid ? `Donate ${formatKes(amount)}` : 'Donate'}
        </button>
        <p className="text-center text-xs text-tan">Pay with M-Pesa or card on Paystack.</p>
      </form>
    </div>
  )
}
