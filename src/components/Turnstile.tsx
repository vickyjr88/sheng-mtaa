import { useEffect, useRef } from 'react'

// Cloudflare Turnstile widget "Sheng Mtaa donations" (site key is public).
// The backend checks the token with the secret key before starting a payment.
export const TURNSTILE_SITE_KEY = '0x4AAAAAAG0UzhYqG4jZVE11'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id?: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let scriptPromise: Promise<void> | null = null
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SCRIPT_SRC
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => {
      scriptPromise = null
      reject(new Error('Turnstile failed to load'))
    }
    document.head.appendChild(s)
  })
  return scriptPromise
}

type Props = {
  action: string
  onToken: (token: string | null) => void
  // Change this number to get a fresh token (tokens are single use).
  resetKey?: number
}

export function Turnstile({ action, onToken, resetKey = 0 }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  const tokenCb = useRef(onToken)
  useEffect(() => {
    tokenCb.current = onToken
  }, [onToken])

  useEffect(() => {
    let cancelled = false
    loadScript()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile || widgetId.current) return
        widgetId.current = window.turnstile.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action,
          callback: (t: string) => tokenCb.current(t),
          'expired-callback': () => tokenCb.current(null),
          'error-callback': () => tokenCb.current(null),
        })
      })
      .catch(() => tokenCb.current(null))
    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [action])

  useEffect(() => {
    if (resetKey > 0 && widgetId.current && window.turnstile) {
      tokenCb.current(null)
      window.turnstile.reset(widgetId.current)
    }
  }, [resetKey])

  return <div ref={box} className="flex min-h-[65px] justify-center" />
}
