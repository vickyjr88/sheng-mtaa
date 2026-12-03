// Google Analytics 4 (gtag.js), loaded only in production builds and only
// when VITE_GA_MEASUREMENT_ID is set, so local dev never pollutes the
// property's numbers.
//
// This is an SPA, so the automatic page_view on load is turned off and
// usePageViewTracking() sends one per React Router location instead -
// including the first one. In GA4, keep Admin > Data streams > Enhanced
// measurement > "Page changes based on browser history events" OFF, or
// every client-side navigation is counted twice.

type Gtag = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag?: Gtag
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID
export const analyticsEnabled = import.meta.env.PROD && Boolean(measurementId)

let initialized = false

export function initAnalytics() {
  if (!analyticsEnabled || initialized) return
  initialized = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag.js reads the `arguments` object itself, not an array copy.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', measurementId, { send_page_view: false })
}

// Sends a GA4 event (e.g. 'share', 'search'), using GA's recommended
// event names and parameters where one exists.
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (!analyticsEnabled || !window.gtag) return
  window.gtag('event', name, params)
}

let lastTrackedPath: string | null = null

export function trackPageView(path: string) {
  if (!analyticsEnabled || !window.gtag) return
  // React StrictMode and re-renders can repeat the same location.
  if (path === lastTrackedPath) return
  lastTrackedPath = path

  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  })
}
