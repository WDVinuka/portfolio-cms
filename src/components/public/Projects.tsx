import { ArrowUpRight, Camera, Clapperboard } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Project } from '../../types/portfolio'

interface Props {
  projects: Project[]
  photographyCoverImage: string
  cinematographyCoverImage: string
}

export default function Projects({
  projects,
  photographyCoverImage,
  cinematographyCoverImage,
}: Props) {
  const categories = [
    {
      title: 'Photography',
      description:
        'A collection of photographs capturing moments, people, places, and stories through my lens.',
      path: '/photography',
      icon: Camera,
      image: photographyCoverImage,
      count: projects.filter(
        project => project.category === 'Photography',
      ).length,
    },
    {
      title: 'Cinematography',
      description:
        'Explore visual stories, creative films, and cinematic projects brought to life through motion.',
      path: '/cinematography',
      icon: Clapperboard,
      image: cinematographyCoverImage,
      count: projects.filter(
        project => project.category === 'Cinematography',
      ).length,
    },
  ]

  return (
    <section
      id="projects"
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
          My work
        </p>

        <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
          Portfolio
        </h2>

        <p className="mt-5 max-w-2xl text-sm leading-7 opacity-60 sm:text-base">
          Explore my creative work through photography and cinematography.
          Each collection tells its own story.
        </p>

        {/* Category Tiles */}
        <div className="mt-12 grid gap-7 md:grid-cols-2">
          {categories.map(category => {
            const Icon = category.icon

            return (
              <Link
                key={category.title}
                to={category.path}
                className="group relative block min-h-[360px] overflow-hidden rounded-2xl border border-white/10 transition duration-500 hover:-translate-y-2 hover:border-[var(--portfolio-accent,#d5a85c)] sm:min-h-[430px]"
              >
                {/* Background Image */}
                {category.image ? (
                  <img
                    src={category.image}
                    alt={`${category.title} collection`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundColor: 'var(--portfolio-primary, #171820)',
                    }}
                  />
                )}

                {/* Image Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10 transition duration-500 group-hover:from-black/95 group-hover:via-black/65" />

                {/* Category Content */}
                <div className="absolute inset-0 flex flex-col justify-between p-7 sm:p-9">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm transition duration-300 group-hover:border-[var(--portfolio-accent,#d5a85c)] group-hover:text-[var(--portfolio-accent,#d5a85c)]">
                      <Icon size={22} />
                    </div>

                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition duration-300 group-hover:border-[var(--portfolio-accent,#d5a85c)] group-hover:bg-[var(--portfolio-accent,#d5a85c)] group-hover:text-black">
                      <ArrowUpRight size={21} />
                    </span>
                  </div>

                  <div>
                    <p
                      className="mb-3 text-xs font-medium uppercase tracking-[0.25em]"
                      style={{
                        color: 'var(--portfolio-accent, #d5a85c)',
                      }}
                    >
                      Explore collection
                    </p>

                    <h3 className="text-3xl font-bold text-white sm:text-4xl">
                      {category.title}
                    </h3>

                    <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
                      {category.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-5">
                      <span className="text-xs uppercase tracking-wider text-white/70">
                        {category.count}{' '}
                        {category.count === 1 ? 'Project' : 'Projects'}
                      </span>

                      <span
                        className="text-sm font-medium transition duration-300 group-hover:translate-x-1"
                        style={{
                          color: 'var(--portfolio-accent, #d5a85c)',
                        }}
                      >
                        View collection →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}