import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// The signed-in member's links: the desktop avatar menu and the mobile
// "Me" page both use this list.
export function AccountLinks({ onNavigate, className = '' }: { onNavigate?: () => void; className?: string }) {
  const { user, signOut } = useAuth()
  if (!user) return null

  const item = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-cream-deep hover:text-ink'
    }`

  return (
    <div className={className}>
      <NavLink to={`/users/${user.slug}`} className={item} onClick={onNavigate}>
        My public profile
      </NavLink>
      <NavLink to="/profile" end className={item} onClick={onNavigate}>
        Edit profile
      </NavLink>
      <NavLink to="/submit" className={item} onClick={onNavigate}>
        Add a word or post
      </NavLink>
      <NavLink to="/orders" className={item} onClick={onNavigate}>
        My orders
      </NavLink>
      <NavLink to="/wishlist" className={item} onClick={onNavigate}>
        Wishlist
      </NavLink>
      <button
        type="button"
        onClick={() => {
          void signOut()
          onNavigate?.()
        }}
        className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink"
      >
        Log out
      </button>
    </div>
  )
}

export function initialOf(user: { first_name: string | null; email: string }) {
  return (user.first_name?.trim() || user.email).charAt(0).toUpperCase()
}
