import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { infoErrorMessage, sendContactMessage, type ContactMessage } from '../api/info'
import { FormErrors, TextAreaField, TextField } from '../components/FormField'
import { PaymentResult, primaryButtonClass } from '../components/PaymentResult'
import { useAuth } from '../contexts/AuthContext'
import { useFormToken } from '../hooks/useFormToken'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

const EMPTY: Required<Omit<ContactMessage, 'form_token'>> = { name: '', email: '', phone: '', subject: '', message: '', website: '' }

export function ContactPage() {
  usePageTitle('Contact us')
  const { user } = useAuth()
  const [fields, setFields] = useState(EMPTY)
  const formToken = useFormToken()
  const set = (key: keyof typeof EMPTY) => (value: string) => setFields((f) => ({ ...f, [key]: value }))

  useEffect(() => {
    if (!user) return
    setFields((f) => ({
      ...f,
      name: f.name || [user.first_name, user.last_name].filter(Boolean).join(' '),
      email: f.email || user.email,
    }))
  }, [user])

  const send = useMutation({
    mutationFn: () =>
      sendContactMessage({
        ...(Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()])) as unknown as ContactMessage),
        form_token: formToken,
      }),
    onSuccess: () => trackEvent('generate_lead', { method: 'contact_form' }),
  })

  if (send.isSuccess) {
    return (
      <PaymentResult tone="success" title="Message sent">
        <p>Asante! We'll reply to {fields.email} soon.</p>
        <Link to="/" className={primaryButtonClass}>
          Back to Sheng Mtaa
        </Link>
      </PaymentResult>
    )
  }

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-2xl font-black text-ink">Contact us</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Questions, a word we got wrong, an order, or just sema? Send us a message. You might find a quick answer in
        the{' '}
        <Link to="/faqs" className="font-semibold text-brand-600 hover:underline">
          FAQs
        </Link>
        .
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send.mutate()
        }}
        className="mt-5 space-y-4"
      >
        <TextField label="Name" value={fields.name} onChange={set('name')} required maxLength={100} autoComplete="name" />
        <TextField
          label="Email"
          type="email"
          value={fields.email}
          onChange={set('email')}
          required
          maxLength={254}
          autoComplete="email"
        />
        <TextField
          label="Phone (optional)"
          type="tel"
          value={fields.phone}
          onChange={set('phone')}
          maxLength={30}
          autoComplete="tel"
        />
        <TextField label="Subject (optional)" value={fields.subject} onChange={set('subject')} maxLength={150} />
        <TextAreaField label="Message" value={fields.message} onChange={set('message')} required rows={6} maxLength={5000} />
        {/* Bot trap: hidden from people and screen readers. */}
        <input
          type="text"
          name="website"
          value={fields.website}
          onChange={(e) => set('website')(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        {send.isError && <FormErrors messages={[infoErrorMessage(send.error, 'Your message was not sent.')]} />}
        <button
          type="submit"
          disabled={send.isPending}
          className="w-full rounded-full bg-brand-cta px-6 py-3 font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {send.isPending ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </div>
  )
}
