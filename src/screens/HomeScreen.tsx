import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '@/lib/store'
import { 
  Calendar, 
  Star, 
  Cloud, 
  Sunrise, 
  Sunset,
  Thermometer,
  Droplets,
  Eye,
  MapPin,
  Loader2,
  ExternalLink
} from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { NasaApod, WeatherData } from '@/types/database'

export default function HomeScreen() {
  const { sessions, events, location, setLocation, user, locationEnabled, fetchUserPreferences, saveLocationPreference } = useStore()
  const [apod, setApod] = useState<NasaApod | null>(null)
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loadingApod, setLoadingApod] = useState(true)
  const [loadingWeather, setLoadingWeather] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  
  useEffect(() => {
    if (user) {
      fetchUserPreferences()
    }
  }, [user, fetchUserPreferences])
  
  useEffect(() => {
    const autoLoadLocation = async () => {
      if (locationEnabled && !location) {
        console.log('Auto-loading location (enabled in preferences)...')
        await requestLocation()
      }
    }
    autoLoadLocation()
  }, [locationEnabled])
  
  useEffect(() => {
    const fetchApod = async () => {
      try {
        const apiKey = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY'
        console.log('Fetching NASA APOD with key:', apiKey)
        const response = await fetch(
          `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`
        )
        console.log('NASA response status:', response.status)
        if (!response.ok) {
          throw new Error(`NASA API returned ${response.status}`)
        }
        const text = await response.text()
        console.log('NASA response text (first 100 chars):', text.substring(0, 100))
        const data = JSON.parse(text)
        console.log('NASA APOD data:', data.title)
        setApod(data)
      } catch (error) {
        console.error('Error fetching APOD:', error)
      } finally {
        setLoadingApod(false)
      }
    }
    fetchApod()
  }, [])
  
  useEffect(() => {
    const fetchWeather = async () => {
      if (!location) return
      
      setLoadingWeather(true)
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,cloud_cover,visibility,is_day&daily=sunrise,sunset&timezone=auto`
        )
        const data = await response.json()
        setWeather({
          temperature: data.current.temperature_2m,
          humidity: data.current.relative_humidity_2m,
          cloudcover: data.current.cloud_cover,
          visibility: data.current.visibility / 1000,
          sunrise: data.daily.sunrise[0].split('T')[1],
          sunset: data.daily.sunset[0].split('T')[1],
          is_day: data.current.is_day === 1
        })
      } catch (error) {
        console.error('Error fetching weather:', error)
      } finally {
        setLoadingWeather(false)
      }
    }
    fetchWeather()
  }, [location])
  
  const requestLocation = async () => {
    console.log('requestLocation called')
    setLocationError(null)
    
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
        setLocation({ latitude: lat, longitude: lon })
      } else {
        setLocationError('Coordonnées non disponibles')
      }
    } catch (error) {
      console.error('Location error:', error)
      setLocationError('Impossible de récupérer la localisation')
    }
  }
  
  const recentSessions = sessions.slice(0, 3)
  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date()).slice(0, 3)
  
  const getObservationConditions = () => {
    if (!weather) return null
    const cloudScore = weather.cloudcover < 20 ? 'Excellent' : weather.cloudcover < 50 ? 'Bon' : weather.cloudcover < 80 ? 'Moyen' : 'Mauvais'
    const visibilityScore = weather.visibility > 10 ? 'Excellente' : weather.visibility > 5 ? 'Bonne' : 'Reduite'
    return { cloudScore, visibilityScore }
  }
  
  const conditions = getObservationConditions()
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bienvenue</h1>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">{formatDate(new Date())}</p>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Star className="text-primary" size={20} />
            Image Astronomique du Jour
          </h2>
          <span className="text-xs text-muted-foreground">NASA APOD</span>
        </div>
        {loadingApod ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : apod ? (
          <div className="grid md:grid-cols-2 gap-4 p-4">
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              {apod.media_type === 'image' ? (
                <img 
                  src={apod.url} 
                  alt={apod.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <iframe
                  src={apod.url}
                  title={apod.title}
                  className="w-full h-full"
                  allowFullScreen
                />
              )}
            </div>
            <div className="flex flex-col">
              <h3 className="font-semibold text-foreground mb-2">{apod.title}</h3>
              <p className="text-sm text-muted-foreground flex-1 line-clamp-6">
                {apod.explanation}
              </p>
              {apod.copyright && (
                <p className="text-xs text-muted-foreground mt-2">
                  Copyright: {apod.copyright}
                </p>
              )}
              {apod.hdurl && (
                <a 
                  href={apod.hdurl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  Voir en HD <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            Impossible de charger l&apos;image
          </div>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2 mb-4">
            <Cloud className="text-accent" size={20} />
            Conditions d&apos;observation
          </h2>
          
          {!location ? (
            <div className="text-center py-6">
              <MapPin size={32} className="mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground mb-3">
                {locationEnabled ? 'Chargement de votre localisation...' : 'Activez la geolocalisation dans les parametres pour voir les conditions locales'}
              </p>
              {!locationEnabled && (
                <Link
                  to="/settings"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors inline-block"
                >
                  Aller aux parametres
                </Link>
              )}
              {locationError && (
                <p className="text-xs text-destructive mt-2">{locationError}</p>
              )}
            </div>
          ) : loadingWeather ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-primary" size={24} />
            </div>
          ) : weather ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin size={14} />
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-secondary/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Thermometer size={14} />
                    Temperature
                  </div>
                  <p className="text-lg font-semibold text-foreground">{weather.temperature}C</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Droplets size={14} />
                    Humidite
                  </div>
                  <p className="text-lg font-semibold text-foreground">{weather.humidity}%</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Cloud size={14} />
                    Couverture
                  </div>
                  <p className="text-lg font-semibold text-foreground">{weather.cloudcover}%</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Eye size={14} />
                    Visibilite
                  </div>
                  <p className="text-lg font-semibold text-foreground">{weather.visibility.toFixed(1)} km</p>
                </div>
              </div>
              
              <div className="flex justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-2 text-sm">
                  <Sunrise size={16} className="text-warning" />
                  <span className="text-muted-foreground">Lever:</span>
                  <span className="text-foreground font-mono">{weather.sunrise}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Sunset size={16} className="text-orange-400" />
                  <span className="text-muted-foreground">Coucher:</span>
                  <span className="text-foreground font-mono">{weather.sunset}</span>
                </div>
              </div>
              
              {conditions && (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                  <p className="text-sm">
                    <span className="text-muted-foreground">Ciel: </span>
                    <span className={`font-medium ${conditions.cloudScore === 'Excellent' ? 'text-success' : conditions.cloudScore === 'Bon' ? 'text-accent' : conditions.cloudScore === 'Moyen' ? 'text-warning' : 'text-destructive'}`}>
                      {conditions.cloudScore}
                    </span>
                    <span className="text-muted-foreground"> | Visibilite: </span>
                    <span className="text-foreground font-medium">{conditions.visibilityScore}</span>
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Calendar className="text-accent" size={20} />
              Evenements a venir
            </h2>
            <Link to="/events" className="text-sm text-primary hover:underline">
              Voir tout
            </Link>
          </div>
          
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">Aucun evenement programme</p>
              <Link to="/events" className="text-sm text-primary hover:underline mt-2 inline-block">
                Ajouter un evenement
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map(event => (
                <div key={event.id} className="bg-secondary/50 rounded-lg p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-foreground">{event.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{event.event_type}</p>
                    </div>
                    <span className="text-sm text-primary font-mono">
                      {formatDate(event.date)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Calendar className="text-primary" size={20} />
            Sessions recentes
          </h2>
          <Link to="/sessions" className="text-sm text-primary hover:underline">
            Voir tout
          </Link>
        </div>
        
        {recentSessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune session enregistree</p>
            <Link to="/sessions" className="text-sm text-primary hover:underline mt-2 inline-block">
              Creer une session
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {recentSessions.map(session => (
              <div key={session.id} className="bg-secondary/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">
                    {formatDate(session.date)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {session.location || 'Lieu non specifie'}
                  </span>
                </div>
                {session.notes && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{session.notes}</p>
                )}
                <div className="flex gap-2 mt-2">
                  {session.seeing && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                      Seeing: {session.seeing}/5
                    </span>
                  )}
                  {session.transparency && (
                    <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded">
                      Transparence: {session.transparency}/5
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
