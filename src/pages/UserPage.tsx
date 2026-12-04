import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Link, useParams } from 'react-router-dom'
import { fetchProfile } from '../api/users'
import { ErrorMessage } from '../components/ErrorMessage'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'

const joinedFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })

function Section({
  title,
  count,
  shown,
  children,
}: {
  title: string
  count: number
  shown: number
  children: React.ReactNode
}) {
  if (count === 0) return null
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-base font-black text-ink">
        {title} <span className="text-sm font-semibold text-tan">({count})</span>
      </h2>
      <ul className="divide-y divide-line rounded-xl border border-line">{children}</ul>
      {count > shown && <p className="mt-1 text-xs text-tan">Showing the latest {shown}.</p>}
    </section>
  )
}

export function UserPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user: currentUser } = useAuth()

  const { data, error, isPending } = useQuery({
    // The viewer is in the key: signing in flips `is_self`.
    queryKey: ['profile', slug, currentUser?.id ?? null],
    queryFn: () => fetchProfile(slug!),
    retry: (count, err) => !(isAxiosError(err) && err.response?.status === 404) && count < 2,
  })

  usePageTitle(data?.user.display_name ?? 'Profile')

  if (isPending) return <Spinner />
  if (isAxiosError(error) && error.response?.status === 404) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="text-ink-soft">We couldn't find that member.</p>
      </div>
    )
  }
  if (error || !data) return <ErrorMessage />

  const { user, counts } = data
  const initial = user.display_name.charAt(0).toUpperCase()
  const empty = counts.shengs + counts.mchongoanos + counts.riengs === 0

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-center gap-4">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-2xl font-black text-white"
        >
          {initial}
        </div>
        <div className="min-w-48 flex-1">
          <h1 className="break-words text-2xl font-black text-ink">{user.display_name}</h1>
          <p className="text-sm text-tan">
            @{user.handle} · Joined {joinedFormat.format(new Date(user.joined_at))}
          </p>
        </div>
        {data.is_self && (
          <Link
            to="/profile"
            className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold text-ink-soft hover:border-brand-500 hover:text-brand-600"
          >
            Edit profile
          </Link>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ['Sheng words', counts.shengs],
            ['Mchongoano', counts.mchongoanos],
            ['Riengs', counts.riengs],
            ['Comments', counts.comments],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-xl bg-cream-deep px-3 py-2 text-center">
            <dt className="text-xs font-semibold text-tan">{label}</dt>
            <dd className="text-xl font-black text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      {empty && (
        <p className="mt-6 text-sm text-ink-soft">
          {data.is_self ? (
            <>
              You haven't posted yet.{' '}
              <Link to="/submit" className="font-semibold text-brand-600 hover:underline">
                Add your first word
              </Link>
              .
            </>
          ) : (
            'No posts yet.'
          )}
        </p>
      )}

      <Section title="Sheng words" count={counts.shengs} shown={data.shengs.length}>
        {data.shengs.map((sheng) => (
          <li key={sheng.id} className="px-4 py-3">
            <Link to={`/shengs/${sheng.slug}`} className="font-bold text-ink hover:text-brand-600">
              {sheng.word}
            </Link>
            <p className="line-clamp-1 text-sm text-ink-soft">{sheng.meaning}</p>
          </li>
        ))}
      </Section>
      <Section title="Mchongoano" count={counts.mchongoanos} shown={data.mchongoanos.length}>
        {data.mchongoanos.map((item) => (
          <li key={item.id} className="px-4 py-3">
            <Link to={`/mchongoanos/${item.id}`} className="line-clamp-2 text-sm text-ink-soft hover:text-brand-600">
              {item.text}
            </Link>
          </li>
        ))}
      </Section>
      <Section title="Riengs" count={counts.riengs} shown={data.riengs.length}>
        {data.riengs.map((item) => (
          <li key={item.id} className="px-4 py-3">
            <Link to={`/riengs/${item.id}`} className="line-clamp-2 text-sm text-ink-soft hover:text-brand-600">
              {item.text}
            </Link>
          </li>
        ))}
      </Section>
    </div>
  )
}
