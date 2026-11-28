import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import { useAuth } from '../../contexts/AuthContext'

interface Props {
  children: ReactNode
}

export default function AdminLayout({ children }: Props) {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <div className="flex min-h-screen bg-[#101116] text-white">
      <div className="hidden md:block">
        <AdminSidebar onLogout={handleLogout} />
      </div>

      <div className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-between border-b border-white/10 px-6 md:px-10">
          <div>
            <h1 className="font-semibold">Admin Dashboard</h1>
            <p className="text-xs text-gray-500">
              Manage your portfolio
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d5a85c]/20 font-bold text-[#d5a85c]">
            O
          </div>
        </header>

        <div className="p-6 md:p-10">
          {children}
        </div>
      </div>
    </div>
  )
}