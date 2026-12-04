import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

function FooterAd() {
  const insRef = useRef<HTMLModElement>(null)
  const pushed = useRef(false)

  useEffect(() => {
    if (pushed.current) return
    pushed.current = true
    try {
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
    } catch {
      // AdSense script may not be loaded yet (blocked, offline) - fail quietly.
    }
  }, [])

  return (
    <ins
      ref={insRef}
      className="adsbygoogle block"
      style={{ display: 'block' }}
      data-ad-client="ca-pub-7584137573418930"
      data-ad-slot="6760469728"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  )
}

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-6 space-y-4 rounded-2xl border border-line bg-white p-4 text-sm text-tan">
      <FooterAd />
      <Link
        to="/download"
        className="block rounded-full bg-ink px-4 py-2 text-center font-semibold text-cream transition-colors hover:bg-ink-soft"
      >
        Download the app
      </Link>
      <Link
        to="/donate"
        className="block rounded-full border border-brand-500 px-4 py-2 text-center font-semibold text-brand-600 transition-colors hover:bg-brand-50"
      >
        Support Sheng Mtaa
      </Link>
      <a
        href="https://twitter.com/shengmtaa"
        target="_blank"
        rel="noreferrer"
        className="block text-center font-semibold text-brand-600 hover:text-brand-700"
      >
        Follow @shengmtaa
      </a>
      <nav aria-label="More" className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-semibold">
        <Link to="/faqs" className="hover:text-ink">
          FAQs
        </Link>
        <Link to="/contact" className="hover:text-ink">
          Contact
        </Link>
        <Link to="/terms" className="hover:text-ink">
          Terms
        </Link>
        <Link to="/privacy" className="hover:text-ink">
          Privacy
        </Link>
      </nav>
      <p className="text-center">&copy;{year} Vital Digital Media.</p>
    </footer>
  )
}
