import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { infoErrorMessage, joinWaitlist, PLAY_STORE_URL } from '../api/info'
import { FormErrors, TextField } from '../components/FormField'
import { useAuth } from '../contexts/AuthContext'
import { useFormToken } from '../hooks/useFormToken'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent)

export function DownloadPage() {
  usePageTitle('Get the app')
  const { user } = useAuth()
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const formToken = useFormToken()
  useEffect(() => {
    if (user) setEmail((e) => e || user.email)
  }, [user])
  const waitlist = useMutation({
    mutationFn: () => joinWaitlist(email.trim(), formToken, website),
    onSuccess: () => trackEvent('join_group', { group_id: 'ios_waitlist' }),
  })

  const android = (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="text-lg font-black text-ink">Android</h2>
      <p className="mt-1 text-sm text-ink-soft">Sheng, mchongoano and riengs in your pocket.</p>
      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackEvent('select_content', { content_type: 'app_download', item_id: 'google_play' })}
        className="mt-4 inline-block rounded-full bg-ink px-6 py-3 font-bold text-cream transition-colors hover:bg-ink-soft"
      >
        Get it on Google Play
      </a>
    </section>
  )

  const ios = (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="text-lg font-black text-ink">iPhone</h2>
      {waitlist.isSuccess ? (
        <p role="status" className="mt-2 text-sm font-semibold text-ink-soft">
          You're on the list. We'll email you when the iPhone app is ready.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink-soft">The iPhone app is coming. Join the waitlist and we'll let you know.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              waitlist.mutate()
            }}
            className="mt-4 space-y-3"
          >
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              required
              autoComplete="email"
            />
            {/* Bot trap: hidden from people and screen readers. */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            {waitlist.isError && <FormErrors messages={[infoErrorMessage(waitlist.error)]} />}
            <button
              type="submit"
              disabled={waitlist.isPending}
              className="rounded-full bg-brand-cta px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:opacity-50"
            >
              {waitlist.isPending ? 'Joining…' : 'Join the waitlist'}
            </button>
          </form>
        </>
      )}
    </section>
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-ink">Get the Sheng Mtaa app</h1>
      {/* Show the visitor's own platform first. */}
      {isApple ? (
        <>
          {ios}
          {android}
        </>
      ) : (
        <>
          {android}
          {ios}
        </>
      )}
    </div>
  )
}
