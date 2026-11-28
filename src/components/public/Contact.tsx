import { Mail, Phone, MapPin } from 'lucide-react'
import type { Profile } from '../../types/portfolio'

export default function Contact({ profile }: { profile: Profile }) {
  const contactCards = [
    {
      title: 'Email',
      value: profile.email,
      href: profile.email ? `mailto:${profile.email}` : undefined,
      icon: Mail,
    },
    {
      title: 'Phone',
      value: profile.phone,
      href: profile.phone ? `tel:${profile.phone}` : undefined,
      icon: Phone,
    },
    {
      title: 'Location',
      value: profile.location,
      href: undefined,
      icon: MapPin,
    },
  ]

  return (
    <section
      id="contact"
      className="scroll-mt-24 px-6 py-24"
      style={{
        backgroundColor: 'var(--portfolio-background, #101116)',
        color: 'var(--portfolio-text, #e8eaf0)',
      }}
    >
      <div
        className="mx-auto w-full"
        style={{
          maxWidth: 'var(--portfolio-width, 1200px)',
        }}
      >
        {/* Section Heading */}
        <p
          className="text-sm uppercase tracking-[0.3em]"
          style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
        >
          Get in touch
        </p>

        <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
          Contact Me
        </h2>

        <p className="mt-5 max-w-xl leading-8 opacity-65">
          Have a project or opportunity in mind? Feel free to get in touch.
        </p>

        {/* Contact Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {contactCards.map(item => {
            const Icon = item.icon

            const cardContent = (
              <>
                <Icon
                  size={28}
                  style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
                />

                <h3 className="mt-5 font-semibold">
                  {item.title}
                </h3>

                <p className="mt-2 break-all text-sm opacity-65">
                  {item.value || 'Not provided'}
                </p>
              </>
            )

            return item.href ? (
              <a
                key={item.title}
                href={item.href}
                className="rounded-xl border p-7 transition duration-300 hover:-translate-y-1"
                style={{
                  borderColor: 'rgba(255,255,255,0.12)',
                }}
                onMouseEnter={event => {
                  event.currentTarget.style.borderColor =
                    'var(--portfolio-accent, #d5a85c)'
                }}
                onMouseLeave={event => {
                  event.currentTarget.style.borderColor =
                    'rgba(255,255,255,0.12)'
                }}
              >
                {cardContent}
              </a>
            ) : (
              <div
                key={item.title}
                className="rounded-xl border p-7"
                style={{
                  borderColor: 'rgba(255,255,255,0.12)',
                }}
              >
                {cardContent}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}