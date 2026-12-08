import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { BottomTabs } from './BottomTabs'
import { Footer } from './Footer'
import { FreshRail } from './FreshRail'
import { Navigation } from './Navigation'

// Pages that use the full width: the home page has its own layout, and the
// sign-in and payment pages read better without distractions.
const FULL_WIDTH = new Set(['/', '/sign-in', '/sign-up', '/cart', '/checkout', '/checkout/complete', '/donate/complete'])

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const showRail = !FULL_WIDTH.has(pathname)

  return (
    <div className="pb-tabbar flex min-h-svh flex-col bg-cream">
      <Navigation />
      {/* Content pages fill at least a screen, so the footer (and its ad)
          starts below the fold and doesn't jump down as the page loads. */}
      <main className={`mx-auto w-full max-w-6xl flex-1 px-4 py-6 ${showRail ? 'min-h-svh' : ''}`}>
        {showRail ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0">{children}</div>
            <aside className="hidden lg:block">
              <div className="sticky top-20">
                <FreshRail />
              </div>
            </aside>
          </div>
        ) : (
          children
        )}
      </main>
      <Footer />
      <BottomTabs />
    </div>
  )
}
