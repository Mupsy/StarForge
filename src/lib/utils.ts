import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export function formatTime(time: string) {
  return time.slice(0, 5)
}

export function formatCoordinates(ra: string, dec: string) {
  return `${ra} / ${dec}`
}

export function getObjectTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    galaxy: 'spiral',
    nebula: 'cloud',
    cluster: 'stars',
    star: 'star',
    planet: 'circle'
  }
  return icons[type] || 'circle'
}

export function getObjectTypeColor(type: string): string {
  const colors: Record<string, string> = {
    galaxy: 'text-purple-400',
    nebula: 'text-pink-400',
    cluster: 'text-blue-400',
    star: 'text-yellow-400',
    planet: 'text-orange-400'
  }
  return colors[type] || 'text-gray-400'
}

export function getSeeingLabel(seeing: number): string {
  const labels = ['', 'Mauvais', 'Passable', 'Moyen', 'Bon', 'Excellent']
  return labels[seeing] || ''
}

export function getTransparencyLabel(transparency: number): string {
  const labels = ['', 'Voilé', 'Brumeux', 'Moyen', 'Clair', 'Cristallin']
  return labels[transparency] || ''
}
