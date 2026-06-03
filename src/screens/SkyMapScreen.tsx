import { useState, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useStore } from '@/lib/store'
import { MapPin, Moon, Compass, Loader2, ZoomIn, ZoomOut } from 'lucide-react'

export default function SkyMapScreen() {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  
  const [isLoading, setIsLoading] = useState(true)
  const [celestialBodies, setCelestialBodies] = useState<any[]>([])
  const { location: storeLocation, fetchUserPreferences } = useStore()
  
  const equatorialTo3D = (ra: number, dec: number, distance: number = 100) => {
    const raRad = (ra / 24) * Math.PI * 2
    const decRad = (dec * Math.PI) / 180
    return {
      x: distance * Math.cos(decRad) * Math.cos(raRad),
      y: distance * Math.sin(decRad),
      z: distance * Math.cos(decRad) * Math.sin(raRad)
    }
  }
  
  useEffect(() => {
    fetchUserPreferences()
  }, [fetchUserPreferences])
  
  useEffect(() => {
    const starCatalog = [
      { name: 'Sirius', ra: 6.75, dec: -16.72, mag: -1.46 },
      { name: 'Canopus', ra: 6.24, dec: -52.69, mag: -0.74 },
      { name: 'Rigil Kentaurus', ra: 14.29, dec: -60.83, mag: -0.27 },
      { name: 'Arcturus', ra: 14.26, dec: 19.18, mag: -0.04 },
      { name: 'Vega', ra: 18.60, dec: 38.78, mag: 0.03 },
      { name: 'Capella', ra: 5.23, dec: 46.00, mag: 0.08 },
      { name: 'Rigel', ra: 5.24, dec: -8.20, mag: 0.13 },
      { name: 'Procyon', ra: 7.39, dec: 5.23, mag: 0.34 },
      { name: 'Achernar', ra: 1.63, dec: -57.27, mag: 0.46 },
      { name: 'Hadar', ra: 14.07, dec: -60.37, mag: 0.61 }
    ]
    
    setCelestialBodies(starCatalog)
    console.log('[v0] Stellar catalog loaded:', starCatalog.length, 'stars')
  }, [])
  
  useEffect(() => {
    if (!containerRef.current || celestialBodies.length === 0) return
    
    try {
      console.log('[v0] Initializing Three.js scene for sky map')
      
      const scene = new THREE.Scene()
      sceneRef.current = scene
      
      const width = containerRef.current.clientWidth || 800
      const height = containerRef.current.clientHeight || 600
      const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000)
      camera.position.set(0, 0, 0) 
      camera.lookAt(0, 0, -1)
      cameraRef.current = camera
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setSize(width, height)
      renderer.setClearColor(0x000000, 1)
      containerRef.current.appendChild(renderer.domElement)
      rendererRef.current = renderer
      
      const starGeometry = new THREE.BufferGeometry()
      const starCount = 3000
      const positions = new Float32Array(starCount * 3)
      const colors = new Float32Array(starCount * 3)
      const sizes = new Float32Array(starCount)
      
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(Math.random() * 2 - 1)
        const radius = 50 
        
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
        positions[i * 3 + 2] = radius * Math.cos(phi)
        
        const brightness = 0.3 + Math.random() * 0.7
        colors[i * 3] = brightness
        colors[i * 3 + 1] = brightness
        colors[i * 3 + 2] = brightness * 0.95
        
        sizes[i] = 1 + Math.random() * 2
      }
      
      starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      
      const starMaterial = new THREE.PointsMaterial({
        size: 1.5,
        vertexColors: true,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.9
      })
      
      const stars = new THREE.Points(starGeometry, starMaterial)
      scene.add(stars)
      
      const milkyWayGeometry = new THREE.BufferGeometry()
      const milkyWayCount = 2000
      const milkyWayPositions = new Float32Array(milkyWayCount * 3)
      
      for (let i = 0; i < milkyWayCount; i++) {
        const theta = (i / milkyWayCount) * Math.PI * 2
        const phi = (Math.sin(theta * 2) * 0.2 + 0.5) * Math.PI + (Math.random() - 0.5) * 0.3
        const radius = 48
        
        milkyWayPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
        milkyWayPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
        milkyWayPositions[i * 3 + 2] = radius * Math.cos(phi)
      }
      milkyWayGeometry.setAttribute('position', new THREE.BufferAttribute(milkyWayPositions, 3))
      
      const milkyWay = new THREE.Points(
        milkyWayGeometry,
        new THREE.PointsMaterial({ color: 0xaaaaff, size: 1, transparent: true, opacity: 0.3 })
      )
      scene.add(milkyWay)
      
      const poleGeometry = new THREE.BufferGeometry()
      const polePositions = new Float32Array([
        0, 45, 0,   
        0, 48, 0,
        0, -45, 0,  
        0, -48, 0
      ])
      poleGeometry.setAttribute('position', new THREE.BufferAttribute(polePositions, 3))
      
      const poles = new THREE.LineSegments(
        poleGeometry,
        new THREE.LineBasicMaterial({ color: 0xff6644, linewidth: 2, transparent: true, opacity: 0.7 })
      )
      scene.add(poles)
      
      for (const body of celestialBodies) {
        const pos = equatorialTo3D(body.ra, body.dec, 45)
        
        const starGeo = new THREE.SphereGeometry(0.8, 16, 16)
        const starMat = new THREE.MeshBasicMaterial({ 
          color: 0xffffcc,
          transparent: true,
          opacity: 0.9
        })
        const starMesh = new THREE.Mesh(starGeo, starMat)
        starMesh.position.set(pos.x, pos.y, pos.z)
        scene.add(starMesh)
        
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')!
        canvas.width = 256
        canvas.height = 64
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 28px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(body.name, 128, 40)
        
        const texture = new THREE.CanvasTexture(canvas)
        const spriteMat = new THREE.SpriteMaterial({ 
          map: texture, 
          transparent: true,
          opacity: 0.8
        })
        const sprite = new THREE.Sprite(spriteMat)
        sprite.position.set(pos.x * 0.9, pos.y * 0.9 + 3, pos.z * 0.9)
        sprite.scale.set(12, 3, 1)
        scene.add(sprite)
      }
      
      console.log('[v0] Bright stars added:', celestialBodies.length)
      let isDragging = false
      let previousMousePosition = { x: 0, y: 0 }
      let cameraRotation = { x: 0, y: 0 }
      
      renderer.domElement.addEventListener('mousedown', (e: MouseEvent) => {
        isDragging = true
        previousMousePosition = { x: e.clientX, y: e.clientY }
      })
      
      renderer.domElement.addEventListener('mousemove', (e: MouseEvent) => {
        if (isDragging) {
          const deltaX = e.clientX - previousMousePosition.x
          const deltaY = e.clientY - previousMousePosition.y
          
          cameraRotation.y -= deltaX * 0.005
          cameraRotation.x -= deltaY * 0.005
          cameraRotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cameraRotation.x))
          
          scene.rotation.y = cameraRotation.y
          scene.rotation.x = cameraRotation.x
          
          previousMousePosition = { x: e.clientX, y: e.clientY }
        }
      })
      
      renderer.domElement.addEventListener('mouseup', () => {
        isDragging = false
      })
      
      renderer.domElement.addEventListener('mouseleave', () => {
        isDragging = false
      })
      
      renderer.domElement.addEventListener('wheel', (e: WheelEvent) => {
        e.preventDefault()
        camera.fov += e.deltaY * 0.05
        camera.fov = Math.max(30, Math.min(90, camera.fov))
        camera.updateProjectionMatrix()
      }, { passive: false })
      
      const animate = () => {
        requestAnimationFrame(animate)
        renderer.render(scene, camera)
      }
      
      animate()
      
      const handleResize = () => {
        if (!containerRef.current) return
        const w = containerRef.current.clientWidth
        const h = containerRef.current.clientHeight
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }
      
      window.addEventListener('resize', handleResize)
      setIsLoading(false)
      
      console.log('[v0] Sky map initialized successfully')
      
      return () => {
        window.removeEventListener('resize', handleResize)
        if (containerRef.current?.contains(renderer.domElement)) {
          containerRef.current.removeChild(renderer.domElement)
        }
      }
    } catch (error) {
      console.error('[v0] Error initializing sky map:', error)
      setIsLoading(false)
    }
  }, [celestialBodies])
  
  const zoomIn = () => {
    if (cameraRef.current) {
      cameraRef.current.fov = Math.max(30, cameraRef.current.fov - 10)
      cameraRef.current.updateProjectionMatrix()
    }
  }
  
  const zoomOut = () => {
    if (cameraRef.current) {
      cameraRef.current.fov = Math.min(90, cameraRef.current.fov + 10)
      cameraRef.current.updateProjectionMatrix()
    }
  }
  
  const resetView = () => {
    if (sceneRef.current && cameraRef.current) {
      sceneRef.current.rotation.set(0, 0, 0)
      cameraRef.current.fov = 60
      cameraRef.current.updateProjectionMatrix()
    }
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Carte du ciel</h1>
          <p className="text-muted-foreground flex items-center gap-2 mt-1">
            <MapPin size={16} />
            {storeLocation 
              ? `${storeLocation.latitude.toFixed(2)}°, ${storeLocation.longitude.toFixed(2)}°`
              : 'Localisation par défaut (Paris)'
            }
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={zoomIn}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            title="Zoom avant"
          >
            <ZoomIn size={20} className="text-muted-foreground" />
          </button>
          <button
            onClick={zoomOut}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            title="Zoom arrière"
          >
            <ZoomOut size={20} className="text-muted-foreground" />
          </button>
          <button
            onClick={resetView}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            title="Réinitialiser la vue"
          >
            <Compass size={20} className="text-muted-foreground" />
          </button>
        </div>
      </div>
      
      <div
        ref={containerRef}
        className="relative w-full rounded-xl border border-border overflow-hidden bg-black"
        style={{ height: '600px' }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
            <Loader2 size={48} className="animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Initialisation de la carte du ciel...</p>
          </div>
        )}
      </div>
      
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <h2 className="font-semibold text-foreground flex items-center gap-2">
          <Moon size={18} />
          Instructions
        </h2>
        <ul className="text-sm text-muted-foreground space-y-2">
          <li>Cliquez et glissez pour faire pivoter la carte</li>
          <li>Utilisez la molette pour zoomer/dézoomer</li>
          <li>Utilisez les boutons pour contrôler la vue</li>
          <li>Les étoiles blanches représentent les étoiles visibles</li>
          <li>La bande jaune représente la Voie lactée</li>
          <li>Les lignes orange marquent les pôles célestes</li>
        </ul>
      </div>
    </div>
  )
}
