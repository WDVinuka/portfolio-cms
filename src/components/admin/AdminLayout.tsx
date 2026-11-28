import { useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'

import AdminSidebar from './AdminSidebar'
import { useAuth } from '../../contexts/AuthContext'

interface Props {
  children: ReactNode
}

export default function AdminLayout({ children }: Props) {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-[#101116] text-white">

      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <AdminSidebar onLogout={handleLogout} />
      </div>

      {/* Main Content */}
      <div className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-white/10 px-4 sm:px-6 md:px-10">

          <div className="flex items-center gap-3">

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-300 transition hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="font-semibold">Admin Dashboard</h1>
              <p className="text-xs text-gray-500">
                Manage your portfolio
              </p>
            </div>

          </div>

          {/* Owner Avatar */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d5a85c]/20 font-bold text-[#d5a85c]">
            O
          </div>

        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 md:p-10">
          {children}
        </main>

      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">

          {/* Background Overlay */}
          <button
            type="button"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/70"
            aria-label="Close navigation menu"
          />

          {/* Sidebar */}
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto shadow-2xl">
            <AdminSidebar
              onLogout={handleLogout}
              onNavigate={closeMobileMenu}
            />
          </div>

        </div>
      )}

    </div>
  )
}