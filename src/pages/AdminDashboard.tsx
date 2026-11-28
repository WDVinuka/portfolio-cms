import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  User,
  Code,
  Briefcase,
  GraduationCap,
  ExternalLink,
  Settings,
  LogOut,
  Loader2,
} from 'lucide-react'

import AdminLayout from '../components/admin/AdminLayout'
import { initialPortfolio } from '../data/portfolio'
import { useAuth } from '../contexts/AuthContext'

const stats = [
  {
    title: 'Profile',
    value: '1',
    icon: User,
  },
  {
    title: 'Skills',
    value: initialPortfolio.skills.length,
    icon: Code,
  },
  {
    title: 'Projects',
    value: initialPortfolio.projects.length,
    icon: Briefcase,
  },
  {
    title: 'Education',
    value: initialPortfolio.education.length,
    icon: GraduationCap,
  },
]

export default function AdminDashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = async () => {
    setLoggingOut(true)
    setError('')

    try {
      await signOut()
      navigate('/admin/login', { replace: true })
    } catch {
      setError('Unable to log out. Please try again.')
      setLoggingOut(false)
    }
  }

  return (
    <AdminLayout>
      {/* Dashboard heading and account actions */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[#d5a85c]">Welcome back</p>
          <h2 className="mt-2 text-3xl font-bold">Portfolio Overview</h2>
          <p className="mt-3 text-gray-400">
            Manage your personal website from one place.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#171820] p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d5a85c]/10 text-[#d5a85c]">
            <User size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-400">Signed in as</p>
            <p className="max-w-[180px] truncate text-sm font-medium text-white">
              {user?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} />
            )}
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {error}
        </p>
      )}

      {/* Dashboard statistics */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-white/10 bg-[#171820] p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{stat.title}</span>
                <Icon className="text-[#d5a85c]" size={23} />
              </div>

              <p className="mt-5 text-3xl font-bold">{stat.value}</p>
              <p className="mt-2 text-xs text-gray-500">
                Sample content entries
              </p>
            </div>
          )
        })}
      </div>

      {/* Quick actions */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#171820] p-6">
          <h3 className="text-lg font-semibold">Quick Actions</h3>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg bg-white/5 p-4 text-left transition hover:bg-white/10"
            >
              <span className="text-sm">Edit Profile Information</span>
              <User size={18} className="text-[#d5a85c]" />
            </button>

            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg bg-white/5 p-4 text-left transition hover:bg-white/10"
            >
              <span className="text-sm">Manage Projects</span>
              <Briefcase size={18} className="text-[#d5a85c]" />
            </button>

            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg bg-white/5 p-4 text-left transition hover:bg-white/10"
            >
              <span className="text-sm">Customize Website Appearance</span>
              <Settings size={18} className="text-[#d5a85c]" />
            </button>
          </div>
        </div>

        {/* Website status */}
        <div className="rounded-xl border border-white/10 bg-[#171820] p-6">
          <h3 className="text-lg font-semibold">Website Status</h3>

          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Public website</span>
              <span className="text-xs text-green-400">Frontend ready</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Supabase client</span>
              <span className="text-xs text-green-400">Configured</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Authentication</span>
              <span className="text-xs text-green-400">Active</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Live content management</span>
              <span className="text-xs text-yellow-400">In development</span>
            </div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mt-8 flex items-center gap-2 text-sm text-[#d5a85c]"
          >
            Preview public website <ExternalLink size={16} />
          </a>
        </div>
      </div>

      <p className="mt-8 text-xs leading-6 text-gray-500">
        Portfolio content currently uses development sample data.
        Database-driven content management will be implemented next.
      </p>
    </AdminLayout>
  )
}