import { NavLink, useLocation } from 'react-router-dom'
import { HomeIcon, PlannerIcon, MicIcon, InsightsIcon, ProfileIcon } from './icons'

const items = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/planner', label: 'Plan', Icon: PlannerIcon },
  { to: '/assistant', label: 'Assistant', Icon: MicIcon, center: true },
  { to: '/insights', label: 'Insights', Icon: InsightsIcon },
  { to: '/profile', label: 'Me', Icon: ProfileIcon },
]

export function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-card/95 backdrop-blur-sm">
      <div className="mx-auto grid max-w-md grid-cols-5 px-2 pt-1.5">
        {items.map(({ to, label, Icon, center }) => {
          if (center) {
            const active = pathname === to
            return (
              <NavLink key={to} to={to} aria-label={label} className="relative -mt-6 flex flex-col items-center justify-self-center">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-full shadow-lift ring-4 ring-card transition-all duration-300 ${
                    active ? 'bg-leaf scale-105' : 'bg-sage'
                  }`}
                >
                  <Icon size={24} className="text-cream" />
                </span>
                <span className={`mt-1 text-[10.5px] font-medium ${active ? 'text-leaf' : 'text-ink-soft'}`}>
                  {label}
                </span>
              </NavLink>
            )
          }
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl py-1.5 transition-colors ${
                  isActive ? 'text-leaf' : 'text-ink-soft hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={21} />
                  <span className={`text-[10.5px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
                  <span
                    className={`h-0.5 w-4 rounded-full transition-all duration-300 ${
                      isActive ? 'bg-leaf opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
