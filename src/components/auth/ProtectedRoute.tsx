import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ProtectedRoute() {
  const { loading, isOwner } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101116] text-white">
        Checking authentication...
      </div>
    )
  }

  if (!isOwner) {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet />
}