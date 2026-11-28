import { motion } from 'motion/react'
import type { Profile } from '../../types/portfolio'

interface Props {
  profile: Profile
  about: string
}

export default function About({ profile, about }: Props) {
  return (
    <section
      id="about"
      className="scroll-mt-24 px-6 py-24"
      style={{
        backgroundColor: 'var(--portfolio-background, #101116)',
        color: 'var(--portfolio-text, #e8eaf0)',
      }}
    >
      <div
        className="mx-auto grid w-full items-center gap-14 md:grid-cols-2"
        style={{
          maxWidth: 'var(--portfolio-width, 1200px)',
        }}
      >
        {/* About Image */}
        <motion.img
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          src={profile.aboutImage}
          alt={`${profile.name} - About`}
          className="mx-auto aspect-[4/5] w-full max-w-md rounded-2xl object-cover"
        />

        {/* About Content */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-sm uppercase tracking-[0.3em]"
            style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
          >
            Get to know me
          </p>

          <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
            About Me
          </h2>

          <p className="mt-7 whitespace-pre-line leading-8 opacity-70">
            {about}
          </p>

          {/* Personal Information */}
          <div className="mt-8 space-y-4 text-sm">
            <p>
              <span className="mr-2 opacity-50">Name:</span>
              {profile.name}
            </p>

            <p>
              <span className="mr-2 opacity-50">Email:</span>
              <a
                href={`mailto:${profile.email}`}
                className="transition-opacity hover:opacity-70"
                style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
              >
                {profile.email}
              </a>
            </p>

            <p>
              <span className="mr-2 opacity-50">Phone:</span>
              {profile.phone}
            </p>

            <p>
              <span className="mr-2 opacity-50">Location:</span>
              {profile.location}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}