import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import type { Profile, SectionSettings } from '../../types/portfolio'

interface Props {
  profile: Profile
  sections: SectionSettings[]
}

export default function Navbar({ profile, sections }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [...sections]
    .filter(section => section.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder)

  const accentColor = 'var(--portfolio-accent, #d5a85c)'
  const backgroundColor = 'var(--portfolio-background, #101116)'
  const textColor = 'var(--portfolio-text, #e8eaf0)'
  const containerWidth = 'var(--portfolio-width, 1200px)'

  return (
    <header
      className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl"
      style={{
        backgroundColor: `color-mix(in srgb, ${backgroundColor} 95%, transparent)`,
        color: textColor,
      }}
    >
      <nav
        className="mx-auto flex items-center justify-between px-6 py-5"
        style={{ maxWidth: containerWidth }}
      >
        <a
          href="#home"
          className="text-xl font-bold tracking-wide"
          onClick={() => setMenuOpen(false)}
        >
          {profile.name}
          <span style={{ color: accentColor }}>.</span>
        </a>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="text-sm text-white/70 transition-colors hover:text-white"
              onMouseEnter={event => {
                event.currentTarget.style.color = accentColor
              }}
              onMouseLeave={event => {
                event.currentTarget.style.color = ''
              }}
            >
              {section.title}
            </a>
          ))}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden"
          style={{ color: textColor }}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div
          className="flex flex-col gap-5 border-t border-white/10 p-6 md:hidden"
          style={{
            backgroundColor,
            color: textColor,
          }}
        >
          {links.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setMenuOpen(false)}
              className="text-white/70 transition-colors hover:text-white"
              onMouseEnter={event => {
                event.currentTarget.style.color = accentColor
              }}
              onMouseLeave={event => {
                event.currentTarget.style.color = ''
              }}
            >
              {section.title}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}