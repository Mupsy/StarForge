import { ReactNode } from 'react'
import TitleBar from './TitleBar'
import Sidebar from './Sidebar'
import StarBackground from './StarBackground'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-auto relative">
          <StarBackground />
          <div className="relative z-10 p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
