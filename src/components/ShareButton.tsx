import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '../lib/analytics'

interface ShareButtonProps {
  // Path within the app, e.g. /shengs/mathe
  path: string
  // Short text that goes with the link, e.g. "Mathe" means Mother
  text: string
  title?: string
  // For analytics: Sheng / Mchongoano / Rieng / Product
  contentType: string
  itemId: string | number
}

type Method = 'native' | 'whatsapp' | 'x' | 'facebook' | 'copy'

export function ShareButton({ path, text, title, contentType, itemId }: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const url = `${window.location.origin}${path}`

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const track = (method: Method) =>
    trackEvent('share', { method, content_type: contentType, item_id: String(itemId) })

  const handleClick = async () => {
    // Phones get the system share sheet (WhatsApp, Instagram, SMS…).
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, text, url })
        track('native')
      } catch {
        // Dismissed by the user: nothing to do.
      }
      return
    }
    setOpen((value) => !value)
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      track('copy')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link', url)
    }
  }

  const message = `${text}\n${url}`
  const links: { method: Method; label: string; href: string }[] = [
    { method: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(message)}` },
    {
      method: 'x',
      label: 'X (Twitter)',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
    { method: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ]

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-ink-soft transition-colors hover:border-brand-500 hover:text-brand-600"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" />
        </svg>
        Share
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg">
          {links.map((link) => (
            <a
              key={link.method}
              role="menuitem"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                track(link.method)
                setOpen(false)
              }}
              className="block px-4 py-2 text-sm text-ink-soft hover:bg-cream-deep hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={() => void copyLink()}
            className="block w-full px-4 py-2 text-left text-sm text-ink-soft hover:bg-cream-deep hover:text-ink"
          >
            {copied ? 'Link copied ✓' : 'Copy link'}
          </button>
        </div>
      )}
    </div>
  )
}
