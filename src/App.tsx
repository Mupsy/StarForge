import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useStore } from '@/lib/store'
import Layout from '@/components/Layout'
import AuthScreen from '@/screens/AuthScreen'
import HomeScreen from '@/screens/HomeScreen'
import CatalogueScreen from '@/screens/CatalogueScreen'
import ObjectDetailScreen from '@/screens/ObjectDetailScreen'
import SessionsScreen from '@/screens/SessionsScreen'
import EquipmentScreen from '@/screens/EquipmentScreen'
import EventsScreen from '@/screens/EventsScreen'
import SkyMapScreen from '@/screens/SkyMapScreen'
import SettingsScreen from '@/screens/SettingsScreen'
import AboutScreen from '@/screens/AboutScreen'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useStore()
  
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />
  }
  
  return <>{children}</>
}

export default function App() {
  const { setUser, setLoading, fetchCelestialObjects, fetchSessions, fetchEquipment, fetchEvents } = useStore()
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
      
      if (session?.user) {
        fetchCelestialObjects()
        fetchSessions()
        fetchEquipment()
        fetchEvents()
      }
    })
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      
      if (session?.user) {
        fetchCelestialObjects()
        fetchSessions()
        fetchEquipment()
        fetchEvents()
      }
    })
    
    return () => subscription.unsubscribe()
  }, [setUser, setLoading, fetchCelestialObjects, fetchSessions, fetchEquipment, fetchEvents])
  
  return (
    <Routes>
      <Route path="/auth" element={<AuthScreen />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/catalogue" element={<CatalogueScreen />} />
                <Route path="/catalogue/:id" element={<ObjectDetailScreen />} />
                <Route path="/sessions" element={<SessionsScreen />} />
                <Route path="/equipment" element={<EquipmentScreen />} />
                <Route path="/events" element={<EventsScreen />} />
                <Route path="/skymap" element={<SkyMapScreen />} />
                <Route path="/settings" element={<SettingsScreen />} />
                <Route path="/about" element={<AboutScreen />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
