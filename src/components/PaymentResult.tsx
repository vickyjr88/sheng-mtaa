import type { ReactNode } from 'react'

const tones = {
  success: { ring: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300', icon: 'M5 13l4 4L19 7' },
  waiting: { ring: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300', icon: 'M12 7v5l3 2' },
  failed: { ring: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300', icon: 'M6 6l12 12M18 6L6 18' },
} as const

export function PaymentResult({
  tone,
  title,
  children,
}: {
  tone: keyof typeof tones
  title: string
  children?: ReactNode
}) {
  const { ring, icon } = tones[tone]
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-8 text-center">
      <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${ring}`}>
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          {tone === 'waiting' && <circle cx="12" cy="12" r="9" />}
          <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
        </svg>
      </div>
      <h1 className="mt-4 text-xl font-black text-ink">{title}</h1>
      <div className="mt-2 space-y-4 text-sm text-ink-soft">{children}</div>
    </div>
  )
}

export const primaryButtonClass =
  'inline-block rounded-full bg-brand-cta px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:cursor-not-allowed disabled:opacity-50'
export const secondaryButtonClass =
  'inline-block rounded-full border border-line px-6 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:border-brand-500 hover:text-brand-600'
