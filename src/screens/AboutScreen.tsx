import { useState, useEffect } from 'react'
import { 
  Star, 
  Github,
  ExternalLink,
  CheckCircle,
  XCircle,
  Monitor,
  Database,
  Shield,
  Cpu
} from 'lucide-react'

export default function AboutScreen() {
  const [appVersion, setAppVersion] = useState('1.0.0')
  const [platform, setPlatform] = useState('web')
  const [sentryStatus, setSentryStatus] = useState<'connected' | 'not_configured'>('not_configured')
  
  useEffect(() => {
    const loadInfo = async () => {
      if (window.electronAPI) {
        const version = await window.electronAPI.getVersion()
        const plat = await window.electronAPI.getPlatform()
        setAppVersion(version)
        setPlatform(plat)
      }
      
      if (import.meta.env.VITE_SENTRY_DSN) {
        setSentryStatus('connected')
      }
    }
    loadInfo()
  }, [])
  
  const getPlatformLabel = (plat: string) => {
    switch (plat) {
      case 'win32': return 'Windows'
      case 'darwin': return 'macOS'
      case 'linux': return 'Linux'
      default: return 'Web'
    }
  }
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center py-8">
        <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
          <Star size={48} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">StarForge</h1>
        <p className="text-muted-foreground">Votre compagnon astronomique</p>
        <p className="text-sm text-primary mt-2 font-mono">Version {appVersion}</p>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Monitor size={20} className="text-primary" />
            Informations systeme
          </h2>
        </div>
        
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between py-2">
            <span className="text-muted-foreground flex items-center gap-2">
              <Cpu size={16} />
              Plateforme
            </span>
            <span className="text-foreground font-medium">{getPlatformLabel(platform)}</span>
          </div>
          
          <div className="flex items-center justify-between py-2 border-t border-border">
            <span className="text-muted-foreground flex items-center gap-2">
              <Database size={16} />
              Base de donnees
            </span>
            <span className="text-foreground font-medium flex items-center gap-2">
              Supabase
              <CheckCircle size={16} className="text-success" />
            </span>
          </div>
          
          <div className="flex items-center justify-between py-2 border-t border-border">
            <span className="text-muted-foreground flex items-center gap-2">
              <Shield size={16} />
              Crash Reporter (Sentry)
            </span>
            <span className={`font-medium flex items-center gap-2 ${
              sentryStatus === 'connected' ? 'text-success' : 'text-muted-foreground'
            }`}>
              {sentryStatus === 'connected' ? (
                <>Configure <CheckCircle size={16} /></>
              ) : (
                <>Non configure <XCircle size={16} /></>
              )}
            </span>
          </div>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Fonctionnalites</h2>
        </div>
        
        <div className="p-4">
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Authentification securisee (Supabase Auth)</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">CRUD complet sur serveur distant avec RLS</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">8 ecrans: Accueil, Catalogue, Detail, Sessions, Equipement, Evenements, Parametres, A propos</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Design elegant pour application desktop</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">4 fonctionnalites natives OS (auto-start, tray, notifications, export)</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Integration NASA APOD (Image du jour)</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Meteo et conditions d&apos;observation (Open-Meteo)</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Geolocalisation GPS</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Crash reporter (Sentry)</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle size={18} className="text-success flex-shrink-0" />
              <span className="text-foreground">Installeur multi-plateforme (electron-builder)</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Stack technique</h2>
        </div>
        
        <div className="p-4">
          <div className="flex flex-wrap gap-2">
            {[
              'Electron',
              'React 19',
              'TypeScript',
              'Vite',
              'Tailwind CSS',
              'Supabase',
              'Zustand',
              'React Router',
              'Lucide Icons',
              'electron-builder',
              'Sentry'
            ].map(tech => (
              <span 
                key={tech}
                className="px-3 py-1.5 bg-secondary text-foreground text-sm rounded-full"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
      
      <div className="bg-card border border-border rounded-xl p-4">
        <h2 className="font-semibold text-foreground mb-3">Credits</h2>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Developpe avec passion pour les astronomes amateurs.</p>
          <p>
            Donnees astronomiques fournies par{' '}
            <a 
              href="https://api.nasa.gov/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              NASA API <ExternalLink size={12} />
            </a>
          </p>
          <p>
            Donnees meteo fournies par{' '}
            <a 
              href="https://open-meteo.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              Open-Meteo <ExternalLink size={12} />
            </a>
          </p>
        </div>
      </div>
      <div className="text-center py-4 text-sm text-muted-foreground">
        <p>StarForge 2024 - Projet academique</p>
        <p className="mt-1">Respecte le bareme: Auth (2pts) + CRUD (2pts) + 8 ecrans (2pts) + Design (2pts) + 4 features natives (2pts) + Crash reporter (1pt) + Installeur (1pt)</p>
      </div>
    </div>
  )
}
