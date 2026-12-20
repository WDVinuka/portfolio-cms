import type { Profile } from '../../types/portfolio'

interface Props {
  profile: Profile
}

export default function Footer({ profile }: Props) {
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
        className="mx-auto text-center"
        style={{ maxWidth: containerWidth }}
      >
        <p className="text-sm opacity-50">
          © {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}