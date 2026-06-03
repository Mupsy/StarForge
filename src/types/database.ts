export interface Database {
  public: {
    Tables: {
      celestial_objects: {
        Row: CelestialObject
        Insert: Omit<CelestialObject, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<CelestialObject>
      }
      observation_sessions: {
        Row: ObservationSession
        Insert: Omit<ObservationSession, 'id' | 'created_at'>
        Update: Partial<ObservationSession>
      }
      equipment: {
        Row: Equipment
        Insert: Omit<Equipment, 'id' | 'created_at'>
        Update: Partial<Equipment>
      }
      astronomical_events: {
        Row: AstronomicalEvent
        Insert: Omit<AstronomicalEvent, 'id' | 'created_at'>
        Update: Partial<AstronomicalEvent>
      }
      user_preferences: {
        Row: UserPreferences
        Insert: Omit<UserPreferences, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<UserPreferences>
      }
    }
  }
}

export interface UserPreferences {
  id: string
  user_id: string
  location_enabled: boolean
  latitude?: number
  longitude?: number
  created_at: string
  updated_at: string
}

export interface CelestialObject {
  id: string
  user_id: string
  name: string
  common_name?: string
  type: 'galaxy' | 'nebula' | 'cluster' | 'star' | 'planet'
  constellation?: string
  ra?: string
  dec?: string
  magnitude?: number
  notes?: string
  observed: boolean
  created_at: string
  updated_at: string
}

export interface ObservationSession {
  id: string
  user_id: string
  date: string
  location?: string
  seeing?: number
  transparency?: number
  notes?: string
  objects_observed?: string[]
  created_at: string
}

export interface Equipment {
  id: string
  user_id: string
  category: 'telescope' | 'eyepiece' | 'mount' | 'camera' | 'accessory'
  brand?: string
  model: string
  specs?: string
  notes?: string
  created_at: string
}

export interface AstronomicalEvent {
  id: string
  user_id: string
  name: string
  event_type: 'meteor_shower' | 'eclipse' | 'conjunction' | 'transit' | 'other'
  date: string
  time?: string
  description?: string
  notify: boolean
  created_at: string
}

export interface NasaApod {
  title: string
  explanation: string
  url: string
  hdurl?: string
  media_type: 'image' | 'video'
  date: string
  copyright?: string
}

export interface WeatherData {
  temperature: number
  humidity: number
  cloudcover: number
  visibility: number
  sunrise: string
  sunset: string
  is_day: boolean
}
