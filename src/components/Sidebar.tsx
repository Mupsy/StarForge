import { NavLink } from 'react-router-dom'
import { 
  Home, 
  Star, 
  Calendar, 
  Telescope, 
  CalendarDays,
  Globe,
  Settings, 
  Info,
  LogOut
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: Home, label: 'Accueil' },
  { to: '/catalogue', icon: Star, label: 'Catalogue' },
  { to: '/sessions', icon: Calendar, label: 'Sessions' },
  { to: '/equipment', icon: Telescope, label: 'Equipement' },
  { to: '/events', icon: CalendarDays, label: 'Evenements' },
  { to: '/skymap', icon: Globe, label: 'Carte du ciel' },
  { to: '/settings', icon: Settings, label: 'Parametres' },
  { to: '/about', icon: Info, label: 'A propos' },
]

export default function Sidebar() {
  const { signOut, user } = useStore()
  
  return (
    <div className="w-16 bg-card border-r border-border flex flex-col items-center py-4">
      <nav className="flex-1 flex flex-col items-center gap-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 group relative',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )
            }
            title={label}
          >
            <Icon size={20} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-card border border-border rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>
      
      <div className="flex flex-col items-center gap-2 pt-4 border-t border-border">
        <div 
          className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold"
          title={user?.email}
        >
          {user?.email?.charAt(0).toUpperCase()}
        </div>
        <button
          onClick={signOut}
          className="w-10 h-10 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive hover:text-white transition-all duration-200 group relative"
          title="Deconnexion"
        >
          <LogOut size={18} />
          <span className="absolute left-full ml-2 px-2 py-1 bg-card border border-border rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
            Deconnexion
          </span>
        </button>
      </div>
    </div>
  )
}
