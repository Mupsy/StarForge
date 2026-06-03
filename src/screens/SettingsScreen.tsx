import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { 
  Bell, 
  Power, 
  Download, 
  Monitor,
  MapPin,
  CheckCircle,
  XCircle,
  Loader2,
  Play,
  Settings as SettingsIcon
} from 'lucide-react'

export default function SettingsScreen() {
  const { location, setLocation, locationEnabled, setLocationEnabled, saveLocationPreference } = useStore()
  const [autoLaunch, setAutoLaunch] = useState(false)
  const [loadingAutoLaunch, setLoadingAutoLaunch] = useState(true)
  const [savingLocation, setSavingLocation] = useState(false)
  
  const [notificationStatus, setNotificationStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [trayStatus, setTrayStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [geoError, setGeoError] = useState<string | null>(null)
  
  useEffect(() => {
    const loadSettings = async () => {
      if (window.electronAPI) {
        const enabled = await window.electronAPI.getAutoLaunch()
        setAutoLaunch(enabled)
      }
      setLoadingAutoLaunch(false)
    }
    loadSettings()
  }, [])
  
  const handleAutoLaunchToggle = async () => {
    if (!window.electronAPI) return
    const newValue = !autoLaunch
    await window.electronAPI.setAutoLaunch(newValue)
    setAutoLaunch(newValue)
  }
  
  const testNotification = async () => {
    setNotificationStatus('idle')
    if (window.electronAPI) {
      const success = await window.electronAPI.showNotification(
        'Test StarForge',
        'Les notifications fonctionnent correctement !'
      )
      setNotificationStatus(success ? 'success' : 'error')
      setTimeout(() => setNotificationStatus('idle'), 3000)
    } else {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
          new Notification('Test StarForge', { 
            body: 'Les notifications fonctionnent correctement !' 
          })
          setNotificationStatus('success')
        } else {
          setNotificationStatus('error')
        }
        setTimeout(() => setNotificationStatus('idle'), 3000)
      }
    }
  }
  
  const testTray = async () => {
    setTrayStatus('idle')
    if (window.electronAPI) {
      const success = await window.electronAPI.flashTray()
      setTrayStatus(success ? 'success' : 'error')
      setTimeout(() => setTrayStatus('idle'), 3000)
    } else {
      setTrayStatus('error')
      setTimeout(() => setTrayStatus('idle'), 3000)
    }
  }
  
  const testExport = async () => {
    setExportStatus('idle')
    const testData = JSON.stringify({
      app: 'StarForge',
      exportDate: new Date().toISOString(),
      testData: 'Ceci est un test d\'export'
    }, null, 2)
    
    if (window.electronAPI) {
      const result = await window.electronAPI.saveFile(
        testData,
        'starforge-test-export.json'
      )
      setExportStatus(result.success ? 'success' : 'error')
    } else {
      const blob = new Blob([testData], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'starforge-test-export.json'
      a.click()
      URL.revokeObjectURL(url)
      setExportStatus('success')
    }
    setTimeout(() => setExportStatus('idle'), 3000)
  }
  
  const testGeolocation = async () => {
    console.log('testGeolocation called')
    setGeoStatus('loading')
    setGeoError(null)
    
    try {
      console.log('Fetching location from ipapi.co...')
      const response = await fetch('https://ipapi.co/json/', {
        method: 'GET'
      })
      console.log('IP API response status:', response.status)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      
      const data = await response.json()
      console.log('IP API data:', data)
      
      if (data.latitude && data.longitude) {
        const lat = parseFloat(data.latitude)
        const lon = parseFloat(data.longitude)
        console.log('Setting location:', lat, lon)
        setLocation({
          latitude: lat,
          longitude: lon
        })
        setGeoStatus('success')
        setTimeout(() => setGeoStatus('idle'), 3000)
      } else {
        setGeoError('Coordonnées non disponibles')
        setGeoStatus('error')
        setTimeout(() => setGeoStatus('idle'), 5000)
      }
    } catch (error) {
      console.error('Location error:', error)
      setGeoError('Impossible de récupérer la localisation')
      setGeoStatus('error')
      setTimeout(() => setGeoStatus('idle'), 5000)
    }
  }
  
  const toggleLocationEnabled = async () => {
    setSavingLocation(true)
    const newValue = !locationEnabled
    
    if (newValue && !location) {
      try {
        const response = await fetch('https://ipapi.co/json/')
        const data = await response.json()
        if (data.latitude && data.longitude) {
          const lat = parseFloat(data.latitude)
          const lon = parseFloat(data.longitude)
          await saveLocationPreference(lat, lon, newValue)
          setSavingLocation(false)
          return
        }
      } catch (err) {
        console.error('Error getting location:', err)
      }
    } else if (location) {
      await saveLocationPreference(location.latitude, location.longitude, newValue)
    }
    await setLocationEnabled(newValue)
    setSavingLocation(false)
  }
  
  const getStatusIcon = (status: 'idle' | 'loading' | 'success' | 'error') => {
    switch (status) {
      case 'loading':
        return <Loader2 size={16} className="animate-spin text-primary" />
      case 'success':
        return <CheckCircle size={16} className="text-success" />
      case 'error':
        return <XCircle size={16} className="text-destructive" />
      default:
        return null
    }
  }
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Parametres</h1>
        <p className="text-muted-foreground">Configuration de l&apos;application</p>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-primary/5">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <SettingsIcon size={20} className="text-primary" />
            Tests des fonctionnalites natives
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Testez les fonctionnalites natives de l&apos;application
          </p>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Power size={20} className="text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Demarrage automatique</h3>
                <p className="text-sm text-muted-foreground">
                  Lancer StarForge au demarrage du systeme
                </p>
              </div>
            </div>
            
            {loadingAutoLaunch ? (
              <Loader2 size={20} className="animate-spin text-muted-foreground" />
            ) : (
              <button
                onClick={handleAutoLaunchToggle}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  autoLaunch ? 'bg-primary' : 'bg-muted'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                    autoLaunch ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Bell size={20} className="text-accent" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Tester les notifications desktop
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {getStatusIcon(notificationStatus)}
              <button
                onClick={testNotification}
                className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Play size={14} />
                Tester
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <Monitor size={20} className="text-warning" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Zone de notification (Tray)</h3>
                <p className="text-sm text-muted-foreground">
                  Tester l&apos;icone dans la barre des taches
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {getStatusIcon(trayStatus)}
              <button
                onClick={testTray}
                className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Play size={14} />
                Tester
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <Download size={20} className="text-success" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Export de fichiers</h3>
                <p className="text-sm text-muted-foreground">
                  Tester le dialogue de sauvegarde
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {getStatusIcon(exportStatus)}
              <button
                onClick={testExport}
                className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Play size={14} />
                Tester
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <MapPin size={20} className="text-purple-500" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Localisation automatique</h3>
                <p className="text-sm text-muted-foreground">
                  {location 
                    ? `Activée: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                    : 'Autoriser la localisation pour les conditions meteo'
                  }
                </p>
              </div>
            </div>
            
            {savingLocation ? (
              <Loader2 size={20} className="animate-spin text-muted-foreground" />
            ) : (
              <button
                onClick={toggleLocationEnabled}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  locationEnabled ? 'bg-primary' : 'bg-muted'
                }`}
                title={locationEnabled ? 'Localisation activée' : 'Localisation désactivée'}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                    locationEnabled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <MapPin size={20} className="text-blue-500" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Recuperer localisation</h3>
                <p className="text-sm text-muted-foreground">
                  {location 
                    ? `Localisation actuelle: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                    : 'Cliquez pour recuperer votre position'
                  }
                </p>
                {geoError && (
                  <p className="text-xs text-destructive mt-1">{geoError}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {getStatusIcon(geoStatus)}
              <button
                onClick={testGeolocation}
                disabled={geoStatus === 'loading'}
                className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                <Play size={14} />
                {geoStatus === 'loading' ? 'Recherche...' : 'Tester'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl p-4">
        <h2 className="font-semibold text-foreground mb-4">Compte</h2>
        <p className="text-sm text-muted-foreground">
          Les donnees de votre compte sont gerees par Supabase avec Row Level Security (RLS) 
          pour garantir la securite de vos informations.
        </p>
      </div>
      <div className="bg-card border border-border rounded-xl p-4">
        <h2 className="font-semibold text-foreground mb-2">A propos des tests</h2>
        <ul className="text-sm text-muted-foreground space-y-2">
          <li className="flex items-start gap-2">
            <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
            <span><strong>Demarrage auto:</strong> Configure le lancement de l&apos;app au demarrage Windows/macOS/Linux</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
            <span><strong>Notifications:</strong> Envoie une notification systeme native</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
            <span><strong>Tray:</strong> Flash l&apos;icone de la zone de notification</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
            <span><strong>Export:</strong> Ouvre le dialogue systeme de sauvegarde de fichier</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={16} className="text-success mt-0.5 flex-shrink-0" />
            <span><strong>Geolocalisation:</strong> Recupere les coordonnees GPS via l&apos;API du navigateur</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
