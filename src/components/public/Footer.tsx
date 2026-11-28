import type { Profile, SocialLink } from '../../types/portfolio'

interface Props {
  profile: Profile
  socialLinks: SocialLink[]
}

export default function Footer({ profile, socialLinks }: Props) {
  const accentColor = 'var(--portfolio-accent, #d5a85c)'
  const backgroundColor = 'var(--portfolio-background, #101116)'
  const textColor = 'var(--portfolio-text, #e8eaf0)'
  const containerWidth = 'var(--portfolio-width, 1200px)'

  return (
    <footer
      className="border-t border-white/10 px-6 py-8"
      style={{
        backgroundColor,
        color: textColor,
      }}
    >
      <div
        className="mx-auto flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left"
        style={{ maxWidth: containerWidth }}
      >
        <p className="text-sm opacity-50">
          © {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>

        <div className="flex flex-wrap justify-center gap-5">
          {socialLinks.map(link => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm opacity-70 transition-colors hover:opacity-100"
              onMouseEnter={event => {
                event.currentTarget.style.color = accentColor
              }}
              onMouseLeave={event => {
                event.currentTarget.style.color = ''
              }}
            >
              {link.platform}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}