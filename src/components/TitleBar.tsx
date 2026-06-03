import { useState, useEffect } from 'react'
import { Minus, Square, X, Maximize2 } from 'lucide-react'

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false)
  
  useEffect(() => {
    const checkMaximized = async () => {
      if (window.electronAPI) {
        const maximized = await window.electronAPI.isMaximized()
        setIsMaximized(maximized)
      }
    }
    checkMaximized()
  }, [])
  
  const handleMinimize = () => window.electronAPI?.minimize()
  const handleMaximize = async () => {
    await window.electronAPI?.maximize()
    const maximized = await window.electronAPI?.isMaximized()
    setIsMaximized(maximized ?? false)
  }
  const handleClose = () => window.electronAPI?.close()
  
  return (
    <div className="h-10 bg-card border-b border-border flex items-center justify-between px-4 titlebar-drag">
      <div className="flex items-center gap-3">
        <img 
          src="/icon.png" 
          alt="StarForge" 
          className="w-6 h-6 rounded object-cover"
        />
        <span className="text-sm font-semibold text-foreground">StarForge</span>
      </div>
      
      <div className="flex items-center titlebar-no-drag">
        <button
          onClick={handleMinimize}
          className="w-10 h-10 flex items-center justify-center hover:bg-secondary transition-colors"
          title="Minimiser"
        >
          <Minus size={16} className="text-muted-foreground" />
        </button>
        <button
          onClick={handleMaximize}
          className="w-10 h-10 flex items-center justify-center hover:bg-secondary transition-colors"
          title={isMaximized ? 'Restaurer' : 'Maximiser'}
        >
          {isMaximized ? (
            <Maximize2 size={14} className="text-muted-foreground" />
          ) : (
            <Square size={14} className="text-muted-foreground" />
          )}
        </button>
        <button
          onClick={handleClose}
          className="w-10 h-10 flex items-center justify-center hover:bg-destructive transition-colors group"
          title="Fermer"
        >
          <X size={16} className="text-muted-foreground group-hover:text-white" />
        </button>
      </div>
    </div>
  )
}
