import { Link, Navigate } from 'react-router-dom'
import { AccountLinks, initialOf } from '../components/AccountMenu'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'

// The mobile "Me" tab.
export function AccountPage() {
  usePageTitle('Me')
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/sign-in" replace />

  const name = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-xl font-black text-white">
          {initialOf(user)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-black text-ink">{name}</p>
          {user.username && <p className="text-sm text-tan">@{user.username}</p>}
        </div>
      </div>
      <AccountLinks className="rounded-2xl border border-line bg-surface p-2" />
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-2 text-sm font-semibold text-tan">
        <Link to="/donate">Donate</Link>
        <Link to="/faqs">FAQs</Link>
        <Link to="/contact">Contact</Link>
      </div>
    </div>
  )
}
