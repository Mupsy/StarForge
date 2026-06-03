import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '@/lib/store'
import { 
  Search, 
  Plus, 
  Filter,
  Star,
  Eye,
  EyeOff,
  Trash2,
  X
} from 'lucide-react'
import { cn, getObjectTypeColor } from '@/lib/utils'
import type { CelestialObject } from '@/types/database'

const objectTypes = ['all', 'galaxy', 'nebula', 'cluster', 'star', 'planet'] as const
const typeLabels: Record<string, string> = {
  all: 'Tous',
  galaxy: 'Galaxies',
  nebula: 'Nebuleuses',
  cluster: 'Amas',
  star: 'Etoiles',
  planet: 'Planetes'
}

export default function CatalogueScreen() {
  const { celestialObjects, addCelestialObject, deleteCelestialObject, updateCelestialObject } = useStore()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [showObserved, setShowObserved] = useState<'all' | 'observed' | 'not_observed'>('all')
  const [showAddModal, setShowAddModal] = useState(false)
  
  const filteredObjects = celestialObjects.filter(obj => {
    const matchesSearch = obj.name.toLowerCase().includes(search.toLowerCase()) ||
      obj.common_name?.toLowerCase().includes(search.toLowerCase()) ||
      obj.constellation?.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === 'all' || obj.type === typeFilter
    const matchesObserved = showObserved === 'all' || 
      (showObserved === 'observed' && obj.observed) ||
      (showObserved === 'not_observed' && !obj.observed)
    return matchesSearch && matchesType && matchesObserved
  })
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Catalogue</h1>
          <p className="text-muted-foreground">
            {celestialObjects.length} objets dans votre catalogue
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
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-64 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, constellation..."
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-muted-foreground" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2.5 bg-card border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {objectTypes.map(type => (
              <option key={type} value={type}>{typeLabels[type]}</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1">
          {(['all', 'observed', 'not_observed'] as const).map(status => (
            <button
              key={status}
              onClick={() => setShowObserved(status)}
              className={cn(
                'px-3 py-1.5 rounded text-sm transition-colors',
                showObserved === status
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {status === 'all' ? 'Tous' : status === 'observed' ? 'Observes' : 'A observer'}
            </button>
          ))}
        </div>
      </div>
      {filteredObjects.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Star size={48} className="mx-auto mb-4 opacity-50" />
          <p>Aucun objet trouve</p>
          {celestialObjects.length === 0 && (
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 text-primary hover:underline"
            >
              Ajouter votre premier objet
            </button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredObjects.map(obj => (
            <ObjectCard 
              key={obj.id} 
              object={obj}
              onToggleObserved={() => updateCelestialObject(obj.id, { observed: !obj.observed })}
              onDelete={() => deleteCelestialObject(obj.id)}
            />
          ))}
        </div>
      )}
      {showAddModal && (
        <AddObjectModal
          onClose={() => setShowAddModal(false)}
          onAdd={addCelestialObject}
        />
      )}
    </div>
  )
}

function ObjectCard({ 
  object, 
  onToggleObserved,
  onDelete 
}: { 
  object: CelestialObject
  onToggleObserved: () => void
  onDelete: () => void
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div>
          <Link 
            to={`/catalogue/${object.id}`}
            className="font-semibold text-foreground hover:text-primary transition-colors"
          >
            {object.name}
          </Link>
          {object.common_name && (
            <p className="text-sm text-muted-foreground">{object.common_name}</p>
          )}
        </div>
        <span className={cn('text-xs font-medium px-2 py-1 rounded-full bg-secondary', getObjectTypeColor(object.type))}>
          {typeLabels[object.type]}
        </span>
      </div>
      
      {object.constellation && (
        <p className="text-sm text-muted-foreground mb-2">
          Constellation: <span className="text-foreground">{object.constellation}</span>
        </p>
      )}
      
      {(object.ra || object.dec) && (
        <p className="text-xs font-mono text-muted-foreground mb-3">
          {object.ra} / {object.dec}
        </p>
      )}
      
      {object.magnitude && (
        <p className="text-sm text-muted-foreground mb-3">
          Magnitude: <span className="text-foreground">{object.magnitude}</span>
        </p>
      )}
      
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <button
          onClick={onToggleObserved}
          className={cn(
            'flex items-center gap-1.5 text-sm transition-colors',
            object.observed ? 'text-success' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {object.observed ? <Eye size={16} /> : <EyeOff size={16} />}
          {object.observed ? 'Observe' : 'A observer'}
        </button>
        
        <button
          onClick={onDelete}
          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}

function AddObjectModal({ 
  onClose, 
  onAdd 
}: { 
  onClose: () => void
  onAdd: (obj: Omit<CelestialObject, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [commonName, setCommonName] = useState('')
  const [type, setType] = useState<CelestialObject['type']>('star')
  const [constellation, setConstellation] = useState('')
  const [ra, setRa] = useState('')
  const [dec, setDec] = useState('')
  const [magnitude, setMagnitude] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    await onAdd({
      name,
      common_name: commonName || undefined,
      type,
      constellation: constellation || undefined,
      ra: ra || undefined,
      dec: dec || undefined,
      magnitude: magnitude ? parseFloat(magnitude) : undefined,
      notes: notes || undefined,
      observed: false,
      user_id: ''
    })
    
    setLoading(false)
    onClose()
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Ajouter un objet</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Nom (ex: M31, NGC 7000) *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
                required
              />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Nom commun
              </label>
              <input
                type="text"
                value={commonName}
                onChange={(e) => setCommonName(e.target.value)}
                placeholder="ex: Galaxie d'Andromede"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CelestialObject['type'])}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
              >
                <option value="galaxy">Galaxie</option>
                <option value="nebula">Nebuleuse</option>
                <option value="cluster">Amas</option>
                <option value="star">Etoile</option>
                <option value="planet">Planete</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Constellation
              </label>
              <input
                type="text"
                value={constellation}
                onChange={(e) => setConstellation(e.target.value)}
                placeholder="ex: Andromede"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Ascension droite
              </label>
              <input
                type="text"
                value={ra}
                onChange={(e) => setRa(e.target.value)}
                placeholder="ex: 00h 42m 44s"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground font-mono placeholder:text-muted-foreground"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Declinaison
              </label>
              <input
                type="text"
                value={dec}
                onChange={(e) => setDec(e.target.value)}
                placeholder="ex: +41 16' 09''"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground font-mono placeholder:text-muted-foreground"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Magnitude
              </label>
              <input
                type="number"
                step="0.1"
                value={magnitude}
                onChange={(e) => setMagnitude(e.target.value)}
                placeholder="ex: 3.4"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground resize-none"
                placeholder="Observations, astuces..."
              />
            </div>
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
              disabled={loading || !name}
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
