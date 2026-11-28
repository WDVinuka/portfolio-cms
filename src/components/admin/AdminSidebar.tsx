import {
  LayoutDashboard,
  User,
  FileText,
  Code,
  GraduationCap,
  Briefcase,
  Image,
  Settings,
  LogOut,
  Palette,
  Eye,
  ShieldCheck,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const menuItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
  { label: 'Profile', icon: User, href: '/admin/profile' },
  { label: 'About Me', icon: FileText, href: '/admin/about' },
  { label: 'Skills', icon: Code, href: '/admin/skills' },
  { label: 'Education', icon: GraduationCap, href: '/admin/education' },
  { label: 'Experience', icon: Briefcase, href: '/admin/experience' },
  { label: 'Projects', icon: Image, href: '/admin/projects' },
  { label: 'Appearance', icon: Palette, href: '/admin/appearance' },
  { label: 'Site Settings', icon: Settings, href: '/admin/settings' },
]

const accountItems = [
  { label: 'Account Settings', icon: ShieldCheck, href: '/admin/account' },
]

interface Props {
  onLogout?: () => void
}

export default function AdminSidebar({ onLogout }: Props) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/10 bg-[#15161d]">
      <div className="border-b border-white/10 px-6 py-7">
        <h2 className="text-xl font-bold">
          Portfolio<span className="text-[#d5a85c]">CMS</span>
        </h2>
        <p className="mt-2 text-xs text-gray-500">Owner Administration</p>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        {menuItems.map(item => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.label}
              to={item.href}
              end={item.href === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? 'bg-[#d5a85c]/10 text-[#d5a85c]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          )
        })}

        <div className="px-4 pb-1 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Account
          </p>
        </div>

        {accountItems.map(item => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.label}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? 'bg-[#d5a85c]/10 text-[#d5a85c]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-white"
        >
          <Eye size={18} />
          View Website
        </a>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-red-400"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}