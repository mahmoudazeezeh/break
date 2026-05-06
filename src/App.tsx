import { useRef, useState } from 'react'
import { Hero } from './components/Hero'
import { MenuSection } from './components/MenuSection'
import { Footer } from './components/Footer'
import { AdminPanel } from './components/AdminPanel'

export default function App() {
  const menuRef = useRef<HTMLDivElement>(null)
  const [showAdmin, setShowAdmin] = useState(false)

  function scrollToMenu() {
    menuRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-background text-foreground" dir="rtl">
      {/* Hero */}
      <Hero onViewMenu={scrollToMenu} />

      {/* Menu */}
      <div ref={menuRef} className="pt-16">
        <MenuSection />
      </div>

      {/* Footer */}
      <Footer onAdminClick={() => setShowAdmin(true)} />

      {/* Admin Panel */}
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  )
}
