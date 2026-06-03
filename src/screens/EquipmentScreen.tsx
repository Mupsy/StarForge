import { useState } from 'react'
import { useStore } from '@/lib/store'
import { 
  Plus, 
  Telescope,
  Camera,
  Circle,
  Wrench,
  Trash2,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Equipment } from '@/types/database'

const categoryIcons: Record<string, typeof Telescope> = {
  telescope: Telescope,
  eyepiece: Circle,
  mount: Wrench,
  camera: Camera,
  accessory: Wrench
}

const categoryLabels: Record<string, string> = {
  telescope: 'Telescope',
  eyepiece: 'Oculaire',
  mount: 'Monture',
  camera: 'Camera',
  accessory: 'Accessoire'
}

export default function EquipmentScreen() {
  const { equipment, addEquipment, deleteEquipment } = useStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  
  const filteredEquipment = equipment.filter(
    e => categoryFilter === 'all' || e.category === categoryFilter
  )
  
  const categories = ['all', 'telescope', 'eyepiece', 'mount', 'camera', 'accessory']
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Equipement</h1>
          <p className="text-muted-foreground">
            {equipment.length} articles dans votre inventaire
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
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
              categoryFilter === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-muted-foreground hover:text-foreground'
            )}
          >
            {cat === 'all' ? 'Tout' : categoryLabels[cat]}
          </button>
        ))}
      </div>
      
      {filteredEquipment.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Telescope size={48} className="mx-auto mb-4 opacity-50" />
          <p className="mb-4">Aucun equipement trouve</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-primary hover:underline"
          >
            Ajouter votre premier equipement
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEquipment.map(item => (
            <EquipmentCard 
              key={item.id} 
              equipment={item}
              onDelete={() => deleteEquipment(item.id)}
            />
          ))}
        </div>
      )}
      
      {showAddModal && (
        <AddEquipmentModal
          onClose={() => setShowAddModal(false)}
          onAdd={addEquipment}
        />
      )}
    </div>
  )
}

function EquipmentCard({ 
  equipment, 
  onDelete 
}: { 
  equipment: Equipment
  onDelete: () => void
}) {
  const Icon = categoryIcons[equipment.category] || Wrench
  
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="text-primary" size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{equipment.model}</h3>
            {equipment.brand && (
              <p className="text-sm text-muted-foreground">{equipment.brand}</p>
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
      
      <span className="inline-block text-xs font-medium px-2 py-1 rounded-full bg-secondary text-muted-foreground mb-3">
        {categoryLabels[equipment.category]}
      </span>
      
      {equipment.specs && (
        <p className="text-sm text-muted-foreground mb-2 font-mono">{equipment.specs}</p>
      )}
      
      {equipment.notes && (
        <p className="text-sm text-muted-foreground bg-secondary/50 rounded-lg p-2 mt-2">
          {equipment.notes}
        </p>
      )}
    </div>
  )
}

function AddEquipmentModal({ 
  onClose, 
  onAdd 
}: { 
  onClose: () => void
  onAdd: (equip: Omit<Equipment, 'id' | 'created_at'>) => Promise<void>
}) {
  const [category, setCategory] = useState<Equipment['category']>('telescope')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [specs, setSpecs] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    await onAdd({
      category,
      brand: brand || undefined,
      model,
      specs: specs || undefined,
      notes: notes || undefined,
      user_id: ''
    })
    
    setLoading(false)
    onClose()
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Ajouter un equipement</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Categorie *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Equipment['category'])}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
            >
              <option value="telescope">Telescope</option>
              <option value="eyepiece">Oculaire</option>
              <option value="mount">Monture</option>
              <option value="camera">Camera</option>
              <option value="accessory">Accessoire</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Marque
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="ex: Celestron, Sky-Watcher..."
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Modele *
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="ex: NexStar 8SE"
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Specifications
            </label>
            <input
              type="text"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              placeholder="ex: 200mm f/10, 25mm focale..."
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground font-mono"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground resize-none"
              placeholder="Notes supplementaires..."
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
              disabled={loading || !model}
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
