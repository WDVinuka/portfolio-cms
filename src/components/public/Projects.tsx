import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { FaGithub } from 'react-icons/fa'
import type { Project } from '../../types/portfolio'

export default function Projects({ projects }: { projects: Project[] }) {
  const categories = [
    'All',
    ...new Set(projects.map(project => project.category)),
  ]

  const [activeCategory, setActiveCategory] = useState('All')

  const filteredProjects = projects
    .filter(project =>
      activeCategory === 'All' || project.category === activeCategory
    )
    .sort((a, b) => Number(b.featured) - Number(a.featured))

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

        {/* Category Filters */}
        <div className="mt-9 flex flex-wrap gap-3">
          {categories.map(category => {
            const isActive = activeCategory === category

            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className="rounded-lg border px-5 py-2 text-sm transition hover:opacity-80"
                style={{
                  backgroundColor: isActive
                    ? 'var(--portfolio-accent, #d5a85c)'
                    : 'transparent',
                  color: isActive
                    ? 'var(--portfolio-primary, #101116)'
                    : 'var(--portfolio-text, #e8eaf0)',
                  borderColor: isActive
                    ? 'var(--portfolio-accent, #d5a85c)'
                    : 'rgba(255,255,255,0.12)',
                }}
              >
                {category}
              </button>
            )
          })}
        </div>

        {/* Project Cards */}
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map(project => (
            <article
              key={project.id}
              className="group overflow-hidden rounded-xl border transition duration-300 hover:-translate-y-2"
              style={{
                backgroundColor: 'var(--portfolio-primary, #171820)',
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
              {/* Project Image */}
              <div className="overflow-hidden">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="flex aspect-[16/10] items-center justify-center"
                    style={{
                      backgroundColor: 'var(--portfolio-background, #101116)',
                    }}
                  >
                    <span className="text-sm opacity-50">
                      No project image
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6">
                {/* Category and Featured Badge */}
                <div className="flex flex-wrap items-center gap-3">
                  <p
                    className="text-xs uppercase tracking-widest"
                    style={{
                      color: 'var(--portfolio-accent, #d5a85c)',
                    }}
                  >
                    {project.category}
                  </p>

                  {project.featured && (
                    <span
                      className="rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        color: 'var(--portfolio-accent, #d5a85c)',
                        borderColor: 'var(--portfolio-accent, #d5a85c)',
                        backgroundColor: 'rgba(213,168,92,0.10)',
                      }}
                    >
                      Featured
                    </span>
                  )}
                </div>

                {/* Project Title */}
                <h3 className="mt-3 text-xl font-semibold">
                  {project.title}
                </h3>

                {/* Project Description */}
                <p className="mt-3 text-sm leading-7 opacity-65">
                  {project.description}
                </p>

                {/* Technologies */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map(technology => (
                    <span
                      key={technology}
                      className="rounded-md px-3 py-1 text-xs"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.06)',
                        color: 'var(--portfolio-text, #e8eaf0)',
                        opacity: 0.75,
                      }}
                    >
                      {technology}
                    </span>
                  ))}
                </div>

                {/* Project Links */}
                <div className="mt-6 flex flex-wrap gap-5">
                  {project.projectUrl !== '#' && (
                    <a
                      href={project.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-sm transition-opacity hover:opacity-70"
                      style={{
                        color: 'var(--portfolio-accent, #d5a85c)',
                      }}
                    >
                      View project <ExternalLink size={15} />
                    </a>
                  )}

                  {project.githubUrl !== '#' && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-sm opacity-65 transition-opacity hover:opacity-100"
                    >
                      <FaGithub size={15} /> Source
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="mt-12 py-12 text-center">
            <p className="text-lg font-medium">
              No projects found.
            </p>
            <p className="mt-2 text-sm opacity-60">
              Projects in this category will appear here when available.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}