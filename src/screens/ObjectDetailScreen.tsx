import { useParams, Link, useNavigate } from 'react-router-dom'
import { useStore } from '@/lib/store'
import { 
  ArrowLeft,
  Star,
  MapPin,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  Compass
} from 'lucide-react'
import { formatDate, getObjectTypeColor } from '@/lib/utils'

const typeLabels: Record<string, string> = {
  galaxy: 'Galaxie',
  nebula: 'Nebuleuse',
  cluster: 'Amas',
  star: 'Etoile',
  planet: 'Planete'
}

export default function ObjectDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { celestialObjects, updateCelestialObject, deleteCelestialObject } = useStore()
  
  const object = celestialObjects.find(o => o.id === id)
  
  if (!object) {
    return (
      <div className="text-center py-16">
        <Star size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Objet non trouve</h2>
        <Link to="/catalogue" className="text-primary hover:underline">
          Retour au catalogue
        </Link>
      </div>
    )
  }
  
  const handleDelete = async () => {
    if (window.confirm('Etes-vous sur de vouloir supprimer cet objet ?')) {
      await deleteCelestialObject(object.id)
      navigate('/catalogue')
    }
  }
  
  const handleToggleObserved = () => {
    updateCelestialObject(object.id, { observed: !object.observed })
  }
  
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link 
        to="/catalogue"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={18} />
        Retour au catalogue
      </Link>
      
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-foreground">{object.name}</h1>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full bg-secondary ${getObjectTypeColor(object.type)}`}>
                  {typeLabels[object.type]}
                </span>
              </div>
              {object.common_name && (
                <p className="text-lg text-muted-foreground">{object.common_name}</p>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleObserved}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  object.observed 
                    ? 'bg-success/10 text-success border border-success/20' 
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {object.observed ? <Eye size={18} /> : <EyeOff size={18} />}
                {object.observed ? 'Observe' : 'Marquer observe'}
              </button>
              <button
                onClick={handleDelete}
                className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {(object.ra || object.dec) && (
              <div className="bg-secondary/50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Compass size={16} />
                  Coordonnees
                </h3>
                <div className="space-y-2 font-mono text-sm">
                  {object.ra && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ascension droite:</span>
                      <span className="text-foreground">{object.ra}</span>
                    </div>
                  )}
                  {object.dec && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Declinaison:</span>
                      <span className="text-foreground">{object.dec}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            <div className="bg-secondary/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <Star size={16} />
                Proprietes
              </h3>
              <div className="space-y-2 text-sm">
                {object.constellation && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <MapPin size={14} />
                      Constellation:
                    </span>
                    <span className="text-foreground">{object.constellation}</span>
                  </div>
                )}
                {object.magnitude && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Magnitude:</span>
                    <span className="text-foreground">{object.magnitude}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="text-foreground">{typeLabels[object.type]}</span>
                </div>
              </div>
            </div>
          </div>
          {object.notes && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Notes</h3>
              <p className="text-foreground bg-secondary/50 rounded-lg p-4">{object.notes}</p>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
            <span>Ajoute le {formatDate(object.created_at)}</span>
            <span>Derniere modification: {formatDate(object.updated_at)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
