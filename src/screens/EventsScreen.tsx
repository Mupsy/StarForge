import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { 
  Plus, 
  CalendarDays,
  Bell,
  BellOff,
  Trash2,
  X,
  Sparkles,
  Moon,
  Sun,
  Orbit,
  AlertCircle,
  Zap
} from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { AstronomicalEvent } from '@/types/database'

const eventTypeIcons: Record<string, typeof Sparkles> = {
  meteor_shower: Sparkles,
  eclipse: Moon,
  conjunction: Orbit,
  transit: Sun,
  neo: AlertCircle,
  other: CalendarDays
}

const eventTypeLabels: Record<string, string> = {
  meteor_shower: 'Pluie de meteores',
  eclipse: 'Eclipse',
  conjunction: 'Conjonction',
  transit: 'Transit',
  neo: 'Asteroide proche',
  other: 'Autre'
}

interface AstronomicalData {
  name: string
  event_type: 'meteor_shower' | 'eclipse' | 'conjunction' | 'transit' | 'neo' | 'other'
  date: string
  time?: string
  description: string
}

export default function EventsScreen() {
  const { events, addEvent, updateEvent, deleteEvent } = useStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [astronomicalEvents, setAstronomicalEvents] = useState<AstronomicalData[]>([])
  const [loadingAstro, setLoadingAstro] = useState(false)
  
  useEffect(() => {
    const fetchAstronomicalEvents = async () => {
      setLoadingAstro(true)
      try {
        const today = new Date()
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
        const startDate = today.toISOString().split('T')[0]
        const endDate = nextWeek.toISOString().split('T')[0]
        
        const allEvents: AstronomicalData[] = []
        
        console.log('Fetching NASA NEO data...')
        try {
          const apiKey = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY'
          const neoResponse = await fetch(
            `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${apiKey}`
          )
          
          if (neoResponse.ok) {
            const neoData = await neoResponse.json()
            console.log('NEO data received:', neoData.element_count, 'asteroids')
            
            for (const dateStr in neoData.near_earth_objects) {
              const objects = neoData.near_earth_objects[dateStr]
              for (const obj of objects.slice(0, 2)) {
                allEvents.push({
                  name: obj.name,
                  event_type: 'neo',
                  date: dateStr,
                  description: `Distance: ${Math.round(obj.close_approach_data[0]?.miss_distance?.kilometers || 0).toLocaleString()} km`
                })
              }
            }
          }
        } catch (e) {
          console.error('NASA NEO fetch error:', e)
        }

        const curatedEvents: AstronomicalData[] = [
          {
            name: 'Lyrids Meteor Shower',
            event_type: 'meteor_shower',
            date: '2026-06-05',
            description: 'ZHR: 15-20 meteores/heure - Radiant: Lyra constellation'
          },
          {
            name: 'Conjonction Vénus-Jupiter',
            event_type: 'conjunction',
            date: '2026-06-08',
            description: 'Distance minimale: 0.3° - Visible à l\'œil nu'
          },
          {
            name: 'Pluie de Piscides',
            event_type: 'meteor_shower',
            date: '2026-06-10',
            description: 'ZHR: 10-15 meteores/heure - Radiant: Poisson austral'
          },
          {
            name: 'Éclipse partielle de Lune',
            event_type: 'eclipse',
            date: '2026-06-20',
            description: 'Ombre terrestre couvre 34% du disque lunaire'
          },
          {
            name: 'Solstice d\'été',
            event_type: 'other',
            date: '2026-06-21',
            description: 'Jour le plus long de l\'année dans l\'hémisphère nord'
          },
          {
            name: 'Aquariides Delta',
            event_type: 'meteor_shower',
            date: '2026-07-30',
            description: 'ZHR: 20-25 meteores/heure - Pic principal de l\'été'
          },
          {
            name: 'Perséides',
            event_type: 'meteor_shower',
            date: '2026-08-12',
            description: 'ZHR: 80-100 meteores/heure - Plus grand pic annuel'
          }
        ]
        
        allEvents.push(...curatedEvents)
        
        allEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        const uniqueEvents = Array.from(new Map(allEvents.map(e => [e.name, e])).values())
        
        console.log('Total astronomical events:', uniqueEvents.length)
        setAstronomicalEvents(uniqueEvents)
      } catch (error) {
        console.error('Error fetching astronomical data:', error)
      } finally {
        setLoadingAstro(false)
      }
    }
    
    fetchAstronomicalEvents()
  }, [])
  
  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date())
  const pastEvents = events.filter(e => new Date(e.date) < new Date())
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Evenements astronomiques</h1>
          <p className="text-muted-foreground">
            {upcomingEvents.length} evenements personnels + données NASA en direct
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus size={18} />
          Ajouter
        </button>
      </div>
      {astronomicalEvents.length > 0 && (
        <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={20} className="text-warning" />
          <h2 className="text-lg font-semibold text-foreground">Événements astronomiques en direct</h2>
          <span className="text-sm text-muted-foreground">({astronomicalEvents.length})</span>
        </div>
          <div className="space-y-3">
            {astronomicalEvents.map((event, idx) => {
              const getEventIcon = (type: string) => {
                switch (type) {
                  case 'meteor_shower': return Sparkles
                  case 'eclipse': return Moon
                  case 'conjunction': return Orbit
                  case 'transit': return Sun
                  case 'neo': return AlertCircle
                  default: return CalendarDays
                }
              }
              
              const getEventColor = (type: string) => {
                switch (type) {
                  case 'meteor_shower': return 'text-yellow-500 bg-yellow-500/10'
                  case 'eclipse': return 'text-indigo-500 bg-indigo-500/10'
                  case 'conjunction': return 'text-cyan-500 bg-cyan-500/10'
                  case 'transit': return 'text-orange-500 bg-orange-500/10'
                  case 'neo': return 'text-red-500 bg-red-500/10'
                  default: return 'text-primary bg-primary/10'
                }
              }
              
              const Icon = getEventIcon(event.event_type)
              const colorClass = getEventColor(event.event_type)
              
              return (
                <div key={idx} className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClass}`}>
                        <Icon size={24} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{event.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {eventTypeLabels[event.event_type]}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-mono text-sm text-primary">{formatDate(event.date)}</p>
                    </div>
                  </div>
                  
                  {event.description && (
                    <p className="text-sm text-muted-foreground mt-3 pl-15">
                      {event.description}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
      
      {loadingAstro && (
        <div className="bg-card border border-border rounded-xl p-4 text-center text-muted-foreground">
          Chargement des données astronomiques NASA...
        </div>
      )}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Vos evenements</h2>
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
            <CalendarDays size={48} className="mx-auto mb-4 opacity-50" />
            <p className="mb-4">Aucun evenement programme</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-primary hover:underline"
            >
              Ajouter un evenement
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map(event => (
              <EventCard 
                key={event.id} 
                event={event}
                onToggleNotify={() => updateEvent(event.id, { notify: !event.notify })}
                onDelete={() => deleteEvent(event.id)}
              />
            ))}
          </div>
        )}
      </div>
      {pastEvents.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4 text-muted-foreground">Passes</h2>
          <div className="space-y-3 opacity-60">
            {pastEvents.slice(0, 5).map(event => (
              <EventCard 
                key={event.id} 
                event={event}
                onToggleNotify={() => updateEvent(event.id, { notify: !event.notify })}
                onDelete={() => deleteEvent(event.id)}
                isPast
              />
            ))}
          </div>
        </div>
      )}
      
      {showAddModal && (
        <AddEventModal
          onClose={() => setShowAddModal(false)}
          onAdd={addEvent}
        />
      )}
    </div>
  )
}

function EventCard({ 
  event, 
  onToggleNotify,
  onDelete,
  isPast = false
}: { 
  event: AstronomicalEvent
  onToggleNotify: () => void
  onDelete: () => void
  isPast?: boolean
}) {
  const Icon = eventTypeIcons[event.event_type] || CalendarDays
  
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${isPast ? 'bg-muted' : 'bg-primary/10'}`}>
            <Icon className={isPast ? 'text-muted-foreground' : 'text-primary'} size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{event.name}</h3>
            <p className="text-sm text-muted-foreground">
              {eventTypeLabels[event.event_type]}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="font-mono text-sm text-primary">{formatDate(event.date)}</p>
            {event.time && (
              <p className="text-xs text-muted-foreground font-mono">{event.time.slice(0, 5)}</p>
            )}
          </div>
          
          {!isPast && (
            <button
              onClick={onToggleNotify}
              className={`p-2 rounded-lg transition-colors ${
                event.notify 
                  ? 'text-warning bg-warning/10' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title={event.notify ? 'Notifications activees' : 'Activer les notifications'}
            >
              {event.notify ? <Bell size={18} /> : <BellOff size={18} />}
            </button>
          )}
          
          <button
            onClick={onDelete}
            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      
      {event.description && (
        <p className="text-sm text-muted-foreground mt-3 pl-15">
          {event.description}
        </p>
      )}
    </div>
  )
}

function AddEventModal({ 
  onClose, 
  onAdd 
}: { 
  onClose: () => void
  onAdd: (event: Omit<AstronomicalEvent, 'id' | 'created_at'>) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [eventType, setEventType] = useState<AstronomicalEvent['event_type']>('meteor_shower')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [description, setDescription] = useState('')
  const [notify, setNotify] = useState(true)
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    await onAdd({
      name,
      event_type: eventType,
      date,
      time: time || undefined,
      description: description || undefined,
      notify,
      user_id: ''
    })
    
    setLoading(false)
    onClose()
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Ajouter un evenement</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Nom de l&apos;evenement *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex: Perseides 2024"
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Type *
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as AstronomicalEvent['event_type'])}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
            >
              <option value="meteor_shower">Pluie de meteores</option>
              <option value="eclipse">Eclipse</option>
              <option value="conjunction">Conjonction</option>
              <option value="transit">Transit</option>
              <option value="other">Autre</option>
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Heure
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground resize-none"
              placeholder="Details sur l'evenement..."
            />
          </div>
          
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="notify"
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
              className="w-4 h-4 rounded border-border"
            />
            <label htmlFor="notify" className="text-sm text-foreground">
              Activer les notifications pour cet evenement
            </label>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !name || !date}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Ajout...' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
