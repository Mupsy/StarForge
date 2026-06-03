import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/lib/store'
import { supabase } from '@/lib/supabase'
import { Star, Mail, Lock, Loader2 } from 'lucide-react'
import StarBackground from '@/components/StarBackground'

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, signUp, setUser, fetchCelestialObjects, fetchSessions, fetchEquipment, fetchEvents } = useStore()
  const navigate = useNavigate()
  
  useEffect(() => {
    const checkAuth = async () => {
      console.log('Checking existing session...')
      const { data: { session } } = await supabase.auth.getSession()
      console.log('Session found:', !!session, session?.user?.email)
      if (session) {
        console.log('User already logged in, loading data...')
        setUser(session.user)
        await Promise.all([
          fetchCelestialObjects(),
          fetchSessions(),
          fetchEquipment(),
          fetchEvents()
        ])
        navigate('/')
      }
    }
    checkAuth()
  }, [navigate, setUser, fetchCelestialObjects, fetchSessions, fetchEquipment, fetchEvents])
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    console.log('Auth attempt:', isLogin ? 'signin' : 'signup', email)
    
    const { error: authError } = isLogin 
      ? await signIn(email, password)
      : await signUp(email, password)
    
    setLoading(false)
    
    if (authError) {
      console.error('Auth error:', authError)
      setError(authError)
    } else if (!isLogin) {
      console.log('Signup successful')
      setError('Verifiez votre email pour confirmer votre inscription.')
    } else {
      console.log('Signin successful, loading data...')
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUser(session.user)
        await Promise.all([
          fetchCelestialObjects(),
          fetchSessions(),
          fetchEquipment(),
          fetchEvents()
        ])
        navigate('/')
      }
    }
  }
  
  return (
    <div className="h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <StarBackground />
      
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <img 
              src="/icon.png" 
              alt="StarForge" 
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">StarForge</h1>
          <p className="text-muted-foreground">Votre compagnon astronomique</p>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-6 shadow-xl">
          <div className="flex mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
                isLogin 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
                !isLogin 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Inscription
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="votre@email.com"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>
            
            {error && (
              <div className={`text-sm p-3 rounded-lg ${
                error.includes('Verifiez') 
                  ? 'bg-success/10 text-success border border-success/20'
                  : 'bg-destructive/10 text-destructive border border-destructive/20'
              }`}>
                {error}
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {isLogin ? 'Se connecter' : 'Creer un compte'}
            </button>
          </form>
        </div>
        
        <p className="text-center text-muted-foreground text-sm mt-6">
          {isLogin ? 'Pas encore de compte ?' : 'Deja un compte ?'}
          {' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary hover:underline"
          >
            {isLogin ? 'Inscrivez-vous' : 'Connectez-vous'}
          </button>
        </p>
      </div>
    </div>
  )
}
