import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/',          icon: HomeIcon,       label: 'Home'      },
  { to: '/checklist', icon: CheckIcon,      label: 'Today'     },
  { to: '/progress',  icon: ChartIcon,      label: 'Progress'  },
  { to: '/shopping',  icon: CartIcon,       label: 'Shopping'  },
  { to: '/settings',  icon: SettingsIcon,   label: 'Settings'  },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-slate-900/95 backdrop-blur border-t border-slate-700/60 z-50 safe-bottom">
      <div className="flex items-stretch h-[60px]">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 gap-0.5 text-[10px] font-medium transition-colors
               ${isActive ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} active={isActive} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

function HomeIcon({ size, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={active ? 0 : 1.8}>
      <path d="M3 12L12 4l9 8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
function CheckIcon({ size, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="4" y="4" width="16" height="16" rx="3" fill={active ? 'currentColor' : 'none'} opacity={active ? 0.2 : 1}/>
      <rect x="4" y="4" width="16" height="16" rx="3"/>
      <path d="M8 12l3 3 5-5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
function ChartIcon({ size, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M3 20h18" strokeLinecap="round"/>
      <path d="M7 20V12" strokeLinecap="round" strokeWidth={active ? 2.5 : 1.8}/>
      <path d="M12 20V8" strokeLinecap="round" strokeWidth={active ? 2.5 : 1.8}/>
      <path d="M17 20V4" strokeLinecap="round" strokeWidth={active ? 2.5 : 1.8}/>
    </svg>
  )
}
function CartIcon({ size, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" fill={active ? 'currentColor' : 'none'} opacity={active ? 0.2 : 1}/>
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
      <path d="M3 6h18" strokeLinecap="round"/>
      <path d="M16 10a4 4 0 01-8 0" strokeLinecap="round"/>
    </svg>
  )
}
function SettingsIcon({ size, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="3" fill={active ? 'currentColor' : 'none'}/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  )
}
