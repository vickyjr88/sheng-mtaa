import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { useTheme } from '../hooks/useTheme'
import { AccountLinks, initialOf } from './AccountMenu'
import { Icon } from './Icons'

const SECTIONS = [
  { to: '/shengs', label: 'Sheng' },
  { to: '/mchongoanos', label: 'Mchongoano' },
  { to: '/riengs', label: 'Riengs' },
  { to: '/products', label: 'Shop' },
  { to: '/deals', label: 'Deals' },
]

const iconButton =
  'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink'

function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 text-lg font-black tracking-tight text-ink">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#e58619] to-[#0f9488] text-sm text-white"
      >
        S
      </span>
      <span>
        Sheng<span className="text-brand-500">Mtaa</span>
      </span>
    </Link>
  )
}

function HeaderSearch() {
  const navigate = useNavigate()
  const location = useLocation()
  const [value, setValue] = useState('')

  // Clear the box once the reader has left the search page.
  useEffect(() => {
    if (location.pathname !== '/search') setValue('')
  }, [location.pathname])

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        const q = value.trim()
        navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
      }}
      className="relative hidden w-60 xl:block"
    >
      <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tan" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search Sheng, mchongoano…"
        aria-label="Search"
        className="w-full rounded-full border border-line bg-cream-deep/60 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-tan focus:border-brand-500 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
    </form>
  )
}

function CartButton() {
  const { count } = useCart()
  return (
    <NavLink
      to="/cart"
      aria-label={count ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart'}
      title="Cart"
      className={({ isActive }) => `${iconButton} ${isActive ? 'text-brand-600' : ''}`}
    >
      <Icon name="cart" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-cta px-1 text-[10px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </NavLink>
  )
}

function ThemeButton() {
  const { theme, toggle } = useTheme()
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={iconButton}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}

function AccountButton() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  if (!user) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Link to="/sign-in" className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
          Log in
        </Link>
        <Link
          to="/sign-up"
          className="whitespace-nowrap rounded-full bg-brand-cta px-4 py-1.5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover"
        >
          Sign up
        </Link>
      </div>
    )
  }

  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Your account"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-cta text-sm font-black text-white ring-offset-2 ring-offset-cream transition hover:ring-2 hover:ring-brand-300"
      >
        {initialOf(user)}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-xl shadow-black/10">
          <p className="truncate px-3 pb-2 pt-1 text-xs text-tan">{user.email}</p>
          <AccountLinks onNavigate={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}

// Phones get the sections in the bottom tab bar; this sheet holds the rest.
function MobileMenu({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const link = 'block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-soft hover:bg-cream-deep hover:text-ink'
  return (
    <nav className="border-t border-line bg-surface px-4 py-3 sm:hidden">
      <Link to="/deals" className={link} onClick={onClose}>
        Deals
      </Link>
      {user && (
        <Link to="/submit" className={link} onClick={onClose}>
          Add a word or post
        </Link>
      )}
      <Link to="/donate" className={link} onClick={onClose}>
        Donate
      </Link>
      <Link to="/download" className={link} onClick={onClose}>
        Get the app
      </Link>
      <Link to="/about" className={link} onClick={onClose}>
        About
      </Link>
      <Link to="/faqs" className={link} onClick={onClose}>
        FAQs
      </Link>
      <Link to="/contact" className={link} onClick={onClose}>
        Contact
      </Link>
      {!user && (
        <div className="mt-2 flex gap-2 border-t border-line pt-3">
          <Link to="/sign-in" onClick={onClose} className="flex-1 rounded-full border border-line py-2 text-center text-sm font-semibold text-ink">
            Log in
          </Link>
          <Link to="/sign-up" onClick={onClose} className="flex-1 rounded-full bg-brand-cta py-2 text-center text-sm font-bold text-white">
            Sign up
          </Link>
        </div>
      )}
    </nav>
  )
}

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setMenuOpen(false), [location.pathname])

  const section = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:text-ink'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Logo />
        <nav aria-label="Sections" className="ml-2 hidden items-center gap-1 sm:flex">
          {SECTIONS.map((s) => (
            <NavLink key={s.to} to={s.to} className={section}>
              {s.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <HeaderSearch />
          <NavLink to="/search" aria-label="Search" title="Search" className={`${iconButton} xl:hidden`}>
            <Icon name="search" />
          </NavLink>
          <ThemeButton />
          <CartButton />
          <AccountButton />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'More'}
            aria-expanded={menuOpen}
            className={`${iconButton} sm:hidden`}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </header>
  )
}
