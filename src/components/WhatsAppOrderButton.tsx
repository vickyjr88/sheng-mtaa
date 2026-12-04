import { useId, useState } from 'react'
import { whatsappOrderUrl, type OrderableProduct } from '../api/products'

interface WhatsAppOrderButtonProps {
  product: OrderableProduct
  /** Selected colour, if the product has variants with a colour choice. */
  color?: string | null
  /** Selected size, from the active variant's size list. */
  size?: string | null
  /** Free-text size the shopper typed via "My size isn't listed". */
  customSize?: string | null
  className?: string
  iconOnly?: boolean
}

// The one place that builds the wa.me link and renders the button, so every
// entry point (product card, detail page) sends an identically-formatted
// order message - matches ApplicationHelper#whatsapp_product_order_url on
// the Rails site, including the size/colour line.
export function WhatsAppOrderButton({
  product,
  color,
  size,
  customSize,
  className = '',
  iconOnly = false,
}: WhatsAppOrderButtonProps) {
  const url = whatsappOrderUrl(product, import.meta.env.VITE_WHATSAPP_PHONE, {
    color,
    size: customSize?.trim() || size,
  })

  if (iconOnly) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        aria-label={`Order ${product.name} on WhatsApp`}
        title="Order on WhatsApp"
        onClick={(e) => e.stopPropagation()}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-colors hover:bg-[#1ebe5b] ${className}`}
      >
        <WhatsAppIcon />
      </a>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={`flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-center font-bold text-white transition-colors hover:bg-[#1ebe5b] ${className}`}
    >
      <WhatsAppIcon />
      Order via WhatsApp
    </a>
  )
}

// Lets a shopper type a size that isn't in the product's size list, feeding
// into the same WhatsApp message as a picked chip would - mirrors the
// "My size isn't listed" flow on the Rails product pages exactly (clears
// any chip selection, reveals a free-text field, that text becomes the
// order's size).
export function CustomSizeToggle({
  onCustomSize,
}: {
  onCustomSize: (value: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const inputId = useId()

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 text-sm font-semibold text-brand-600 hover:underline"
      >
        My size isn't listed
      </button>
    )
  }

  return (
    <div className="mt-2">
      <label htmlFor={inputId} className="sr-only">
        Your size
      </label>
      <input
        id={inputId}
        type="text"
        autoFocus
        value={value}
        placeholder="Enter your size"
        onChange={(e) => {
          setValue(e.target.value)
          onCustomSize(e.target.value)
        }}
        className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
      <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.65-1.03-5.13-2.9-7-1.87-1.87-4.35-2.9-7-2.94Zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.37c0-4.55 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.55-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.78.97-.14.17-.29.19-.53.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.36-.77-1.86-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.86-.87 2.09 0 1.23.9 2.42 1.02 2.58.12.17 1.77 2.7 4.28 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  )
}
