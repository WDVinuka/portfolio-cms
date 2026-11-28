import { motion } from 'motion/react'
import { ArrowDown, Download } from 'lucide-react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import type { Profile, SocialLink } from '../../types/portfolio'

interface Props {
  profile: Profile
  socialLinks: SocialLink[]
  heroLayout?: string
}

export default function Hero({
  profile,
  socialLinks,
  heroLayout = 'split',
}: Props) {
  const isCentered = heroLayout === 'centered'

  const iconFor = (platform: string) => {
    if (platform.toLowerCase() === 'github') {
      return <FaGithub size={19} />
    }

    if (platform.toLowerCase() === 'linkedin') {
      return <FaLinkedin size={19} />
    }

    return null
  }

  return (
    <section
      id="hero"
      className="scroll-mt-24 flex min-h-[85vh] items-center px-6 py-20"
    >
      <div
        className={`mx-auto grid w-full items-center gap-14 ${
          isCentered
            ? 'max-w-4xl grid-cols-1 text-center'
            : 'max-w-7xl md:grid-cols-2'
        }`}
        style={{ maxWidth: 'var(--portfolio-width, 1200px)' }}
      >
        {/* Profile Image - Appears first in centered layout */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9 }}
          className={`mx-auto w-full ${
            isCentered
              ? 'order-1 max-w-xs'
              : 'order-2 max-w-md md:order-2'
          }`}
        >
          <div
            className="overflow-hidden rounded-2xl border p-3"
            style={{
              borderColor: 'var(--portfolio-accent)',
              backgroundColor: 'var(--portfolio-primary)',
            }}
          >
            <img
              src={profile.profileImage}
              alt={profile.name}
              className="aspect-[4/5] w-full rounded-xl object-cover"
            />
          </div>
        </motion.div>

        {/* Profile Information */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className={
            isCentered
              ? 'order-2 flex flex-col items-center'
              : 'order-1'
          }
        >
          <p
            className="mb-5 text-sm uppercase tracking-[0.3em]"
            style={{ color: 'var(--portfolio-accent)' }}
          >
            Welcome to my portfolio
          </p>

          <h1 className="text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl">
            Hi, I'm{' '}
            <span style={{ color: 'var(--portfolio-accent)' }}>
              {profile.name}
            </span>
          </h1>

          <h2 className="mt-6 text-2xl opacity-80">
            {profile.designation}
          </h2>

          <p
            className={`mt-6 max-w-lg leading-8 opacity-70 ${
              isCentered ? 'mx-auto' : ''
            }`}
          >
            {profile.tagline}
          </p>

          <div
            className={`mt-9 flex flex-wrap gap-4 ${
              isCentered ? 'justify-center' : ''
            }`}
          >
            <a
              href="#projects"
              className="flex items-center gap-2 rounded-lg px-6 py-3 font-semibold transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--portfolio-accent)',
                color: 'var(--portfolio-primary)',
              }}
            >
              View Projects <ArrowDown size={17} />
            </a>

            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                download
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg border px-6 py-3 transition hover:opacity-70"
                style={{
                  borderColor: 'var(--portfolio-accent)',
                }}
              >
                Download CV <Download size={17} />
              </a>
            )}
          </div>

          <div
            className={`mt-9 flex gap-5 ${
              isCentered ? 'justify-center' : ''
            }`}
          >
            {socialLinks.map(link => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                aria-label={link.platform}
                className="transition hover:opacity-70"
                style={{ color: 'var(--portfolio-accent)' }}
              >
                {iconFor(link.platform)}
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}