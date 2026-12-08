import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useId, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { createOrder, fetchShippingMethods, formatKes, shopErrorMessage } from '../api/shop'
import { FormErrors, TextAreaField, TextField } from '../components/FormField'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { useCart, type CartItem } from '../contexts/CartContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

interface Details {
  name: string
  email: string
  phone: string
  address: string
  shipping_method: string
  notes: string
}

function whatsappCartUrl(items: CartItem[], details: Details, shippingCost: number, total: number) {
  const lines = [
    "Hi! I'd like to order:",
    '',
    ...items.map((i) => {
      const extra = [i.color, i.size].filter(Boolean).join(' / ')
      return `• ${i.quantity} × ${i.name}${extra ? ` (${extra})` : ''} - ${formatKes(Number(i.price) * i.quantity)}`
    }),
    '',
    `Delivery (${details.shipping_method || 'not chosen'}): ${formatKes(shippingCost)}`,
    `Total: ${formatKes(total)}`,
    '',
    `Name: ${details.name}`,
    `Phone: ${details.phone}`,
    `Address: ${details.address}`,
  ]
  return `https://wa.me/${import.meta.env.VITE_WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`
}

export function CheckoutPage() {
  usePageTitle('Checkout')
  const { user } = useAuth()
  const cart = useCart()
  const shippingId = useId()
  const [details, setDetails] = useState<Details>(() => ({
    name: [user?.first_name, user?.last_name].filter(Boolean).join(' '),
    email: user?.email ?? '',
    phone: user?.phone_number ?? '',
    address: '',
    shipping_method: '',
    notes: '',
  }))
  const set = (key: keyof Details) => (value: string) => setDetails((d) => ({ ...d, [key]: value }))

  // Sign-in can finish after the page opens; fill only what's still blank.
  useEffect(() => {
    if (!user) return
    setDetails((d) => ({
      ...d,
      name: d.name || [user.first_name, user.last_name].filter(Boolean).join(' '),
      email: d.email || user.email,
      phone: d.phone || (user.phone_number ?? ''),
    }))
  }, [user])

  const shipping = useQuery({ queryKey: ['shipping-methods'], queryFn: fetchShippingMethods })
  const method = shipping.data?.find((m) => m.name === details.shipping_method)
  const shippingCost = Number(method?.cost ?? 0)
  const total = cart.subtotal + shippingCost

  const order = useMutation({
    mutationFn: () =>
      createOrder({
        name: details.name.trim(),
        email: details.email.trim(),
        phone: details.phone.trim(),
        address: details.address.trim(),
        shipping_method: details.shipping_method,
        notes: details.notes.trim() || undefined,
        line_items: cart.items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity, selected_size: i.size })),
      }),
    onSuccess: (payment) => {
      trackEvent('begin_checkout', { currency: 'KES', value: total })
      // The items now belong to the order; paying again later is done from
      // the order, not the cart.
      cart.clear()
      window.location.assign(payment.authorization_url)
    },
  })

  if (cart.items.length === 0 && !order.isSuccess) return <Navigate to="/cart" replace />
  if (order.isSuccess) return <Spinner />

  const needsShipping = (shipping.data?.length ?? 0) > 0

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-2xl font-black text-ink">Checkout</h1>
      <div className="flex flex-col-reverse gap-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          order.mutate()
        }}
        className="space-y-4 rounded-2xl border border-line bg-surface p-6"
      >
        <h2 className="font-black text-ink">Your details</h2>
        <TextField label="Full name" value={details.name} onChange={set('name')} required autoComplete="name" />
        <TextField label="Email" type="email" value={details.email} onChange={set('email')} required autoComplete="email" />
        <TextField
          label="Phone"
          type="tel"
          value={details.phone}
          onChange={set('phone')}
          required
          autoComplete="tel"
          placeholder="07XX XXX XXX"
        />
        <TextAreaField
          label="Delivery address"
          value={details.address}
          onChange={set('address')}
          required
          rows={3}
          autoComplete="street-address"
          placeholder="Estate, street, building and any landmarks"
        />
        {needsShipping && (
          <div>
            <label htmlFor={shippingId} className="block text-sm font-semibold text-ink">
              Delivery
            </label>
            <select
              id={shippingId}
              required
              value={details.shipping_method}
              onChange={(e) => set('shipping_method')(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            >
              <option value="">Choose how to get it</option>
              {shipping.data!.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} ({Number(m.cost) > 0 ? formatKes(m.cost) : 'Free'})
                </option>
              ))}
            </select>
            {method?.description && <p className="mt-1 text-xs text-tan">{method.description}</p>}
          </div>
        )}
        <TextAreaField label="Notes (optional)" value={details.notes} onChange={set('notes')} rows={2} maxLength={500} />

        {order.isError && <FormErrors messages={[shopErrorMessage(order.error, 'We could not start the payment.')]} />}

        <button
          type="submit"
          disabled={order.isPending || shipping.isPending}
          className="w-full rounded-full bg-brand-cta px-6 py-3 font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {order.isPending ? 'Starting payment…' : `Pay ${formatKes(total)}`}
        </button>
        <p className="text-center text-xs text-tan">
          You'll pay securely with M-Pesa or card on Paystack, then come back here.
        </p>
        {order.isError && (
          <a
            href={whatsappCartUrl(cart.items, details, shippingCost, total)}
            target="_blank"
            rel="noreferrer"
            className="block text-center text-sm font-semibold text-brand-600 hover:underline"
          >
            Or send this order on WhatsApp instead
          </a>
        )}
      </form>

      <aside className="h-fit rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-black text-ink">Order summary</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {cart.items.map((i) => (
            <li key={`${i.variantId}-${i.size ?? ''}`} className="flex justify-between gap-3">
              <span className="text-ink-soft">
                {i.quantity} × {i.name}
                {[i.color, i.size].some(Boolean) && (
                  <span className="block text-xs text-tan">{[i.color, i.size].filter(Boolean).join(' · ')}</span>
                )}
              </span>
              <span className="shrink-0 font-semibold text-ink">{formatKes(Number(i.price) * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="font-semibold text-ink">{formatKes(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Delivery</dt>
            <dd className="font-semibold text-ink">{method ? formatKes(shippingCost) : '—'}</dd>
          </div>
          <div className="flex justify-between text-base">
            <dt className="font-black text-ink">Total</dt>
            <dd className="font-black text-ink">{formatKes(total)}</dd>
          </div>
        </dl>
      </aside>
      </div>
    </div>
  )
}
