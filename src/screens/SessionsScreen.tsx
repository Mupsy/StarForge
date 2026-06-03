import { useState } from 'react'
import { useStore } from '@/lib/store'
import { 
  Plus, 
  Calendar,
  MapPin,
  Eye,
  Sun,
  Trash2,
  X
} from 'lucide-react'
import { formatDate, getSeeingLabel, getTransparencyLabel } from '@/lib/utils'
import type { ObservationSession } from '@/types/database'

export default function SessionsScreen() {
  const { sessions, addSession, deleteSession } = useStore()
  const [showAddModal, setShowAddModal] = useState(false)
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sessions d&apos;observation</h1>
          <p className="text-muted-foreground">
            {sessions.length} sessions enregistrees
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus size={18} />
          Nouvelle session
        </button>
      </div>
      
      {sessions.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Calendar size={48} className="mx-auto mb-4 opacity-50" />
          <p className="mb-4">Aucune session enregistree</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-primary hover:underline"
          >
            Creer votre premiere session
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map(session => (
            <SessionCard 
              key={session.id} 
              session={session}
              onDelete={() => deleteSession(session.id)}
            />
          ))}
        </div>
      )}
      
      {showAddModal && (
        <AddSessionModal
          onClose={() => setShowAddModal(false)}
          onAdd={addSession}
        />
      )}
    </div>
  )
}

function SessionCard({ 
  session, 
  onDelete 
}: { 
  session: ObservationSession
  onDelete: () => void
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Calendar className="text-primary" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{formatDate(session.date)}</h3>
            {session.location && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin size={14} />
                {session.location}
              </p>
            )}
          </div>
        </div>
        
        <button
          onClick={onDelete}
          className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={18} />
        </button>
      </div>
      
      <div className="flex gap-4 mb-3">
        {session.seeing && (
          <div className="flex items-center gap-2 text-sm">
            <Eye size={16} className="text-accent" />
            <span className="text-muted-foreground">Seeing:</span>
            <span className="text-foreground font-medium">
              {session.seeing}/5 - {getSeeingLabel(session.seeing)}
            </span>
          </div>
        )}
        {session.transparency && (
          <div className="flex items-center gap-2 text-sm">
            <Sun size={16} className="text-warning" />
            <span className="text-muted-foreground">Transparence:</span>
            <span className="text-foreground font-medium">
              {session.transparency}/5 - {getTransparencyLabel(session.transparency)}
            </span>
          </div>
        )}
      </div>
      
      {session.notes && (
        <p className="text-sm text-muted-foreground bg-secondary/50 rounded-lg p-3">
          {session.notes}
        </p>
      )}
      
      {session.objects_observed && session.objects_observed.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            {session.objects_observed.length} objets observes
          </p>
        </div>
      )}
    </div>
  )
}

function AddSessionModal({ 
  onClose, 
  onAdd 
}: { 
  onClose: () => void
  onAdd: (session: Omit<ObservationSession, 'id' | 'created_at'>) => Promise<void>
}) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [location, setLocation] = useState('')
  const [seeing, setSeeing] = useState<number>(3)
  const [transparency, setTransparency] = useState<number>(3)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    await onAdd({
      date,
      location: location || undefined,
      seeing,
      transparency,
      notes: notes || undefined,
      objects_observed: [],
      user_id: ''
    })
    
    setLoading(false)
    onClose()
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Nouvelle session</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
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
              Lieu
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="ex: Observatoire, Jardin..."
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Seeing (1-5)
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={seeing}
                onChange={(e) => setSeeing(parseInt(e.target.value))}
                className="w-full"
              />
              <p className="text-sm text-center text-muted-foreground mt-1">
                {seeing}/5 - {getSeeingLabel(seeing)}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Transparence (1-5)
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={transparency}
                onChange={(e) => setTransparency(parseInt(e.target.value))}
                className="w-full"
              />
              <p className="text-sm text-center text-muted-foreground mt-1">
                {transparency}/5 - {getTransparencyLabel(transparency)}
              </p>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground resize-none"
              placeholder="Conditions, objets observes, impressions..."
            />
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
              disabled={loading}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Ajout...' : 'Creer la session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
