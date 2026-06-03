import { create } from 'zustand'
import { createClient } from '@supabase/supabase-js'
import type { User } from '@supabase/supabase-js'
import type { CelestialObject, ObservationSession, Equipment, AstronomicalEvent } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || ''
const supabase = createClient(supabaseUrl, supabaseAnonKey)

interface Location {
  latitude: number
  longitude: number
}

interface AppState {

  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>

  location: Location | null
  setLocation: (location: Location | null) => void
  locationEnabled: boolean
  setLocationEnabled: (enabled: boolean) => Promise<void>
  fetchUserPreferences: () => Promise<void>
  saveLocationPreference: (latitude: number, longitude: number, enabled: boolean) => Promise<void>
  
  celestialObjects: CelestialObject[]
  sessions: ObservationSession[]
  equipment: Equipment[]
  events: AstronomicalEvent[]

  fetchCelestialObjects: () => Promise<void>
  fetchSessions: () => Promise<void>
  fetchEquipment: () => Promise<void>
  fetchEvents: () => Promise<void>
  
  addCelestialObject: (obj: Omit<CelestialObject, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateCelestialObject: (id: string, obj: Partial<CelestialObject>) => Promise<void>
  deleteCelestialObject: (id: string) => Promise<void>
  
  addSession: (session: Omit<ObservationSession, 'id' | 'created_at'>) => Promise<void>
  updateSession: (id: string, session: Partial<ObservationSession>) => Promise<void>
  deleteSession: (id: string) => Promise<void>
  
  addEquipment: (equip: Omit<Equipment, 'id' | 'created_at'>) => Promise<void>
  updateEquipment: (id: string, equip: Partial<Equipment>) => Promise<void>
  deleteEquipment: (id: string) => Promise<void>
  
  addEvent: (event: Omit<AstronomicalEvent, 'id' | 'created_at'>) => Promise<void>
  updateEvent: (id: string, event: Partial<AstronomicalEvent>) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  
  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message || null }
  },
  
  signUp: async (email, password) => {
    const { error } = await supabase.auth.signUp({ email, password })
    return { error: error?.message || null }
  },
  
  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, celestialObjects: [], sessions: [], equipment: [], events: [] })
  },
  
  location: null,
  locationEnabled: false,
  setLocation: (location) => set({ location }),
  
  setLocationEnabled: async (enabled) => {
    const user = get().user
    if (!user) return
    
    const location = get().location
    if (!location) return
    
    try {
      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          location_enabled: enabled,
          latitude: location.latitude,
          longitude: location.longitude
        }, {
          onConflict: 'user_id'
        })
      
      if (!error) {
        set({ locationEnabled: enabled })
        console.log('[v0] Location preference saved:', enabled)
      } else {
        console.error('[v0] Error saving location preference:', error)
      }
    } catch (err) {
      console.error('[v0] Exception saving location preference:', err)
    }
  },
  
  fetchUserPreferences: async () => {
    const user = get().user
    if (!user) return
    
    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single()
      
      if (error && error.code !== 'PGRST116') {
        console.error('[v0] Error fetching preferences:', error)
        return
      }
      
      if (data) {
        console.log('[v0] Preferences loaded:', data)
        set({
          locationEnabled: data.location_enabled || false,
          location: data.latitude && data.longitude ? {
            latitude: data.latitude,
            longitude: data.longitude
          } : null
        })
      }
    } catch (err) {
      console.error('[v0] Exception fetching preferences:', err)
    }
  },
  
  saveLocationPreference: async (latitude, longitude, enabled) => {
    const user = get().user
    if (!user) return
    
    try {
      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          location_enabled: enabled,
          latitude,
          longitude
        }, {
          onConflict: 'user_id'
        })
      
      if (!error) {
        set({
          locationEnabled: enabled,
          location: { latitude, longitude }
        })
        console.log('[v0] Location saved:', latitude, longitude)
      }
    } catch (err) {
      console.error('[v0] Error saving location:', err)
    }
  },
  
  celestialObjects: [],
  sessions: [],
  equipment: [],
  events: [],
  fetchCelestialObjects: async () => {
    try {
      const { data, error } = await supabase
        .from('celestial_objects')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) console.error('[v0] Fetch celestial_objects error:', error)
      if (data) set({ celestialObjects: data })
      else set({ celestialObjects: [] })
    } catch (err) {
      console.error('[v0] Fetch celestial_objects exception:', err)
    }
  },
  
  fetchSessions: async () => {
    try {
      const { data, error } = await supabase
        .from('observation_sessions')
        .select('*')
        .order('date', { ascending: false })
      if (error) console.error('[v0] Fetch sessions error:', error)
      if (data) set({ sessions: data })
      else set({ sessions: [] })
    } catch (err) {
      console.error('[v0] Fetch sessions exception:', err)
    }
  },
  
  fetchEquipment: async () => {
    try {
      const { data, error } = await supabase
        .from('equipment')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) console.error('[v0] Fetch equipment error:', error)
      if (data) set({ equipment: data })
      else set({ equipment: [] })
    } catch (err) {
      console.error('[v0] Fetch equipment exception:', err)
    }
  },
  
  fetchEvents: async () => {
    try {
      const { data, error } = await supabase
        .from('astronomical_events')
        .select('*')
        .order('date', { ascending: true })
      if (error) console.error('[v0] Fetch events error:', error)
      if (data) set({ events: data })
      else set({ events: [] })
    } catch (err) {
      console.error('[v0] Fetch events exception:', err)
    }
  },
  
  addCelestialObject: async (obj) => {
    const user = get().user
    if (!user) return
    const { data } = await supabase
      .from('celestial_objects')
      .insert({ ...obj, user_id: user.id })
      .select()
      .single()
    if (data) {
      set(state => ({ celestialObjects: [data, ...state.celestialObjects] }))
    }
  },
  
  updateCelestialObject: async (id, obj) => {
    const { data } = await supabase
      .from('celestial_objects')
      .update({ ...obj, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set(state => ({
        celestialObjects: state.celestialObjects.map(o => o.id === id ? data : o)
      }))
    }
  },
  
  deleteCelestialObject: async (id) => {
    await supabase.from('celestial_objects').delete().eq('id', id)
    set(state => ({
      celestialObjects: state.celestialObjects.filter(o => o.id !== id)
    }))
  },
  
  addSession: async (session) => {
    const user = get().user
    if (!user) return
    const { data } = await supabase
      .from('observation_sessions')
      .insert({ ...session, user_id: user.id })
      .select()
      .single()
    if (data) {
      set(state => ({ sessions: [data, ...state.sessions] }))
    }
  },
  
  updateSession: async (id, session) => {
    const { data } = await supabase
      .from('observation_sessions')
      .update(session)
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set(state => ({
        sessions: state.sessions.map(s => s.id === id ? data : s)
      }))
    }
  },
  
  deleteSession: async (id) => {
    await supabase.from('observation_sessions').delete().eq('id', id)
    set(state => ({
      sessions: state.sessions.filter(s => s.id !== id)
    }))
  },
  
  addEquipment: async (equip) => {
    const user = get().user
    if (!user) return
    const { data } = await supabase
      .from('equipment')
      .insert({ ...equip, user_id: user.id })
      .select()
      .single()
    if (data) {
      set(state => ({ equipment: [data, ...state.equipment] }))
    }
  },
  
  updateEquipment: async (id, equip) => {
    const { data } = await supabase
      .from('equipment')
      .update(equip)
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set(state => ({
        equipment: state.equipment.map(e => e.id === id ? data : e)
      }))
    }
  },
  
  deleteEquipment: async (id) => {
    await supabase.from('equipment').delete().eq('id', id)
    set(state => ({
      equipment: state.equipment.filter(e => e.id !== id)
    }))
  },
  
  addEvent: async (event) => {
    const user = get().user
    if (!user) return
    const { data } = await supabase
      .from('astronomical_events')
      .insert({ ...event, user_id: user.id })
      .select()
      .single()
    if (data) {
      set(state => ({ events: [...state.events, data].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      ) }))
    }
  },
  
  updateEvent: async (id, event) => {
    const { data } = await supabase
      .from('astronomical_events')
      .update(event)
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set(state => ({
        events: state.events.map(e => e.id === id ? data : e)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      }))
    }
  },
  
  deleteEvent: async (id) => {
    await supabase.from('astronomical_events').delete().eq('id', id)
    set(state => ({
      events: state.events.filter(e => e.id !== id)
    }))
  }
}))
