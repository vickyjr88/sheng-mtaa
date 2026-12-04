import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

function FooterAd() {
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
      className="adsbygoogle block"
      style={{ display: 'block' }}
      data-ad-client="ca-pub-7584137573418930"
      data-ad-slot="6760469728"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  )
}

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      ['/shengs', 'Sheng dictionary'],
      ['/mchongoanos', 'Mchongoano'],
      ['/riengs', 'Riengs'],
      ['/search', 'Search'],
    ],
  },
  {
    title: 'Shop',
    links: [
      ['/products', 'Shop'],
      ['/deals', 'Deals'],
      ['/cart', 'Cart'],
      ['/orders', 'My orders'],
    ],
  },
  {
    title: 'Sheng Mtaa',
    links: [
      ['/about', 'About'],
      ['/faqs', 'FAQs'],
      ['/contact', 'Contact'],
      ['/terms', 'Terms'],
      ['/privacy', 'Privacy'],
    ],
  },
] as const

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-10 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <FooterAd />
        <div className="mt-6 grid gap-8 sm:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="text-lg font-black text-ink">
              Sheng<span className="text-brand-500">Mtaa</span>
            </p>
            <p className="mt-2 max-w-xs text-sm text-ink-soft">
              The street dictionary of Nairobi, written by the mtaa. Learn it, share it, add yours.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/download"
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream transition-opacity hover:opacity-90"
              >
                Get the app
              </Link>
              <Link
                to="/donate"
                className="rounded-full border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
              >
                Support us
              </Link>
            </div>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-xs font-black uppercase tracking-wider text-tan">{column.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map(([to, label]) => (
                  <li key={to}>
                    <Link to={to} className="text-ink-soft hover:text-brand-600">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-tan">
          <p>&copy;{year} Vital Digital Media.</p>
          <a href="https://twitter.com/shengmtaa" target="_blank" rel="noreferrer" className="font-semibold hover:text-ink">
            Follow @shengmtaa
          </a>
        </div>
      </div>
    </footer>
  )
}
