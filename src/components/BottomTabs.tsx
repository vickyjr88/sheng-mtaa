import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Icon, type IconName } from './Icons'

// Phone navigation: the main sections a thumb's reach away.
export function BottomTabs() {
  const { user } = useAuth()
  const tabs: { to: string; label: string; icon: IconName; end?: boolean }[] = [
    { to: '/', label: 'Home', icon: 'home', end: true },
    { to: '/shengs', label: 'Sheng', icon: 'book' },
    { to: '/mchongoanos', label: 'Chongo', icon: 'laugh' },
    { to: '/riengs', label: 'Riengs', icon: 'music' },
    { to: '/products', label: 'Shop', icon: 'bag' },
    { to: user ? '/me' : '/sign-in', label: 'Me', icon: 'user' },
  ]

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
    >
      <ul className="grid grid-cols-6">
        {tabs.map((tab) => (
          <li key={tab.label}>
            <NavLink
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-brand-600' : 'text-tan'
                }`
              }
            >
              <Icon name={tab.icon} className="h-5.5 w-5.5" />
              {tab.label}
              {tab.label === 'Chongo' && <span className="sr-only"> (Mchongoano)</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
