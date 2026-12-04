import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-semibold transition-colors ${isActive ? 'text-brand-600' : 'text-ink-soft hover:text-ink'}`

const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-brand-50 text-brand-600' : 'text-ink-soft hover:bg-cream-deep hover:text-ink'
  }`

function NavLinks({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const { user, signOut } = useAuth()
  const linkClass = mobile ? mobileNavLinkClass : navLinkClass

  return (
    <>
      <NavLink to="/shengs" className={linkClass} onClick={onNavigate}>
        Sheng
      </NavLink>
      <NavLink to="/mchongoanos" className={linkClass} onClick={onNavigate}>
        Mchongoano
      </NavLink>
      <NavLink to="/riengs" className={linkClass} onClick={onNavigate}>
        Rieng
      </NavLink>
      <NavLink to="/products" className={linkClass} onClick={onNavigate}>
        Shop
      </NavLink>
      <NavLink to="/deals" className={linkClass} onClick={onNavigate}>
        Deals
      </NavLink>
      <NavLink to="/about" className={linkClass} onClick={onNavigate}>
        About
      </NavLink>
      {user ? (
        <>
          <NavLink to="/submit" className={linkClass} onClick={onNavigate}>
            + Add
          </NavLink>
          <NavLink to="/wishlist" className={linkClass} onClick={onNavigate}>
            Wishlist
          </NavLink>
          <NavLink to="/orders" className={linkClass} onClick={onNavigate}>
            Orders
          </NavLink>
          <NavLink to="/profile" className={linkClass} onClick={onNavigate}>
            Profile
          </NavLink>
          <button
            onClick={() => {
              void signOut()
              onNavigate?.()
            }}
            className={
              mobile
                ? 'rounded-lg px-3 py-2 text-left text-sm font-semibold text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink'
                : 'text-left text-sm font-semibold text-ink-soft transition-colors hover:text-ink'
            }
          >
            Log out
          </button>
        </>
      ) : (
        <>
          <NavLink to="/sign-in" className={linkClass} onClick={onNavigate}>
            Login
          </NavLink>
          <NavLink
            to="/sign-up"
            onClick={onNavigate}
            className="rounded-full bg-brand-500 px-4 py-1.5 text-center text-sm font-bold text-white transition-colors hover:bg-brand-600"
          >
            Sign up
          </NavLink>
        </>
      )}
    </>
  )
}

function SearchLink({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <NavLink
      to="/search"
      onClick={onNavigate}
      aria-label="Search"
      title="Search"
      className={({ isActive }) =>
        `flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
          isActive ? 'border-brand-500 text-brand-600' : 'border-line text-ink-soft hover:border-brand-500 hover:text-ink'
        }`
      }
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
      </svg>
    </NavLink>
  )
}

function CartLink({ onNavigate }: { onNavigate?: () => void }) {
  const { count } = useCart()
  return (
    <NavLink
      to="/cart"
      onClick={onNavigate}
      aria-label={count ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart'}
      title="Cart"
      className={({ isActive }) =>
        `relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
          isActive ? 'border-brand-500 text-brand-600' : 'border-line text-ink-soft hover:border-brand-500 hover:text-ink'
        }`
      }
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2" />
        <circle cx="9" cy="20" r="1.3" />
        <circle cx="17" cy="20" r="1.3" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </NavLink>
  )
}

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <NavLink to="/" className="text-lg font-black text-ink" onClick={() => setMenuOpen(false)}>
          Sheng<span className="text-brand-500">Mtaa</span>
        </NavLink>
        <nav className="hidden items-center gap-5 sm:flex">
          <SearchLink />
          <CartLink />
          <NavLinks />
        </nav>
        <div className="flex items-center gap-2 sm:hidden">
          <SearchLink onNavigate={() => setMenuOpen(false)} />
          <CartLink onNavigate={() => setMenuOpen(false)} />
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink sm:hidden"
        >
          {menuOpen ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 sm:hidden">
          <NavLinks mobile onNavigate={() => setMenuOpen(false)} />
        </nav>
      )}
    </header>
  )
}
