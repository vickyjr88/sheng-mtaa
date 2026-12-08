import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  submissionErrorMessages,
  submitMchongoano,
  submitRieng,
  submitSheng,
  type ShengSubmission,
} from '../api/submissions'
import { FormErrors, TextAreaField, TextField } from '../components/FormField'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { trackEvent } from '../lib/analytics'

const KINDS = {
  sheng: { label: 'Sheng word', title: 'Add a Sheng word' },
  mchongoano: { label: 'Mchongoano', title: 'Add a mchongoano' },
  rieng: { label: 'Rieng', title: 'Add a rieng' },
} as const

type Kind = keyof typeof KINDS

const TEXT_MIN = 5
const TEXT_MAX = 2000

const submitClass =
  'rounded-full bg-brand-cta px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:cursor-not-allowed disabled:opacity-50'

function ShengForm({ onDone }: { onDone: (path: string) => void }) {
  const [fields, setFields] = useState<Required<ShengSubmission>>({
    word: '',
    meaning: '',
    use: '',
    origin: '',
    synonyms: '',
    pronounciation: '',
  })
  const set = (key: keyof ShengSubmission) => (value: string) => setFields((f) => ({ ...f, [key]: value }))

  const mutation = useMutation({
    mutationFn: () =>
      submitSheng(
        Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()])) as unknown as ShengSubmission,
      ),
    onSuccess: (sheng) => onDone(`/shengs/${sheng.slug}`),
  })
  const valid = fields.word.trim().length > 0 && fields.meaning.trim().length > 0

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) mutation.mutate()
      }}
      className="space-y-4"
    >
      <TextField label="Word" value={fields.word} onChange={set('word')} required maxLength={60} placeholder="e.g. Fiti" />
      <TextAreaField
        label="Meaning"
        value={fields.meaning}
        onChange={set('meaning')}
        required
        rows={2}
        maxLength={500}
        placeholder="What it means in English or Swahili"
      />
      <TextAreaField
        label="Example (optional)"
        value={fields.use}
        onChange={set('use')}
        rows={2}
        maxLength={500}
        placeholder="Use it in a sentence"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Synonyms (optional)" value={fields.synonyms} onChange={set('synonyms')} maxLength={200} />
        <TextField
          label="Pronunciation (optional)"
          value={fields.pronounciation}
          onChange={set('pronounciation')}
          maxLength={100}
          placeholder="e.g. [fee-tee]"
        />
      </div>
      <TextField
        label="Origin (optional)"
        value={fields.origin}
        onChange={set('origin')}
        maxLength={200}
        placeholder="Where it comes from"
      />
      {mutation.isError && <FormErrors messages={submissionErrorMessages(mutation.error)} />}
      <button type="submit" disabled={!valid || mutation.isPending} className={submitClass}>
        {mutation.isPending ? 'Sending…' : 'Publish word'}
      </button>
    </form>
  )
}

function TextPostForm({ kind, onDone }: { kind: 'mchongoano' | 'rieng'; onDone: (path: string) => void }) {
  const [text, setText] = useState('')
  const [reference, setReference] = useState('')

  const mutation = useMutation({
    mutationFn: async () =>
      kind === 'mchongoano' ? submitMchongoano(text.trim()) : submitRieng(text.trim(), reference.trim() || undefined),
    onSuccess: (post) => onDone(`/${kind === 'mchongoano' ? 'mchongoanos' : 'riengs'}/${post.id}`),
  })
  const valid = text.trim().length >= TEXT_MIN

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) mutation.mutate()
      }}
      className="space-y-4"
    >
      <TextAreaField
        label={kind === 'mchongoano' ? 'Your mchongoano' : 'Your rieng'}
        value={text}
        onChange={setText}
        required
        rows={4}
        maxLength={TEXT_MAX}
        placeholder={kind === 'mchongoano' ? 'Mathe yako ni…' : 'Type it out…'}
        hint={`At least ${TEXT_MIN} characters.`}
      />
      {kind === 'rieng' && (
        <TextField label="Reference (optional)" value={reference} onChange={setReference} maxLength={200} />
      )}
      {mutation.isError && <FormErrors messages={submissionErrorMessages(mutation.error)} />}
      <button type="submit" disabled={!valid || mutation.isPending} className={submitClass}>
        {mutation.isPending ? 'Sending…' : 'Publish'}
      </button>
    </form>
  )
}

export function SubmitPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('type')
  const kind: Kind = requested && requested in KINDS ? (requested as Kind) : 'sheng'
  usePageTitle(KINDS[kind].title)

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/sign-in" replace />

  const onDone = (path: string) => {
    trackEvent('submit_content', { content_type: kind })
    // New posts show up in lists, recents, search and the author's profile.
    void queryClient.invalidateQueries()
    navigate(path)
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-xl font-black text-ink">{KINDS[kind].title}</h1>
      <p className="mt-1 text-sm text-tan">
        It goes live straight away under your name. Keep it clean and kind, and see your posts on{' '}
        <Link to={`/users/${user.slug}`} className="font-semibold text-brand-600 hover:underline">
          your profile
        </Link>
        .
      </p>

      <div role="tablist" aria-label="What to add" className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(KINDS) as Kind[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={kind === key}
            onClick={() => setSearchParams({ type: key }, { replace: true })}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
              kind === key
                ? 'border-brand-cta bg-brand-cta text-white'
                : 'border-line bg-surface text-ink-soft hover:border-brand-500 hover:text-brand-600'
            }`}
          >
            {KINDS[key].label}
          </button>
        ))}
      </div>

      <div className="mt-5" role="tabpanel">
        {kind === 'sheng' ? <ShengForm onDone={onDone} /> : <TextPostForm key={kind} kind={kind} onDone={onDone} />}
      </div>
    </div>
  )
}
