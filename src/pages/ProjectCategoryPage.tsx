import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import type {
  Profile,
  Project,
  SocialLink,
  LayoutSettings,
} from '../types/portfolio'

import { initialPortfolio } from '../data/portfolio'
import { supabase } from '../lib/supabase'
import Footer from '../components/public/Footer'

interface Props {
  category: 'Photography' | 'Cinematography'
}

const defaultLayout = initialPortfolio.layout

export default function ProjectCategoryPage({ category }: Props) {
  const [profile, setProfile] = useState<Profile>(initialPortfolio.profile)
  const [projects, setProjects] = useState<Project[]>([])
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([])
  const [layout, setLayout] = useState<LayoutSettings>(defaultLayout)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadPageData = async () => {
      const [
        profileResult,
        projectsResult,
        socialLinksResult,
        appearanceResult,
      ] = await Promise.all([
        supabase
          .from('profile')
          .select('*')
          .limit(1)
          .maybeSingle(),

        supabase
          .from('projects')
          .select(
            'id, title, category, description, image, technologies, project_url, github_url, featured',
          )
          .eq('is_visible', true)
          .eq('category', category)
          .order('display_order', { ascending: true }),

        supabase
          .from('social_links')
          .select('id, platform, url')
          .eq('is_visible', true)
          .order('display_order', { ascending: true }),

        supabase
          .from('site_settings')
          .select(
            'primary_color, background_color, text_color, accent_color, font_family, hero_layout, container_width',
          )
          .limit(1)
          .maybeSingle(),
      ])

      if (profileResult.error) {
        console.error('Unable to load profile:', profileResult.error.message)
      }

      if (projectsResult.error) {
        console.error('Unable to load projects:', projectsResult.error.message)
      }

      if (socialLinksResult.error) {
        console.error('Unable to load social links:', socialLinksResult.error.message)
      }

      if (appearanceResult.error) {
        console.error('Unable to load appearance settings:', appearanceResult.error.message)
      }

      if (!isMounted) return

      if (profileResult.data) {
        const data = profileResult.data

        setProfile({
          name: data.name ?? initialPortfolio.profile.name,
          designation: data.designation ?? initialPortfolio.profile.designation,
          tagline: data.tagline ?? initialPortfolio.profile.tagline,
          profileImage: data.profile_image ?? initialPortfolio.profile.profileImage,
          aboutImage: data.about_image ?? initialPortfolio.profile.aboutImage,
          email: data.email ?? initialPortfolio.profile.email,
          phone: data.phone ?? initialPortfolio.profile.phone,
          location: data.location ?? initialPortfolio.profile.location,
          cvUrl: data.cv_url ?? initialPortfolio.profile.cvUrl,
        })
      }

      setProjects(
        projectsResult.error
          ? initialPortfolio.projects.filter(
              project => project.category === category,
            )
          : (projectsResult.data ?? []).map(project => ({
              id: project.id,
              title: project.title,
              category: project.category,
              description: project.description ?? '',
              image: project.image ?? '',
              technologies: project.technologies ?? [],
              projectUrl: project.project_url ?? '#',
              githubUrl: project.github_url ?? '#',
              featured: project.featured ?? false,
            })),
      )

      if (!socialLinksResult.error) {
        setSocialLinks(
          (socialLinksResult.data ?? []).map(link => ({
            id: link.id,
            platform: link.platform,
            url: link.url,
          })),
        )
      }

      if (appearanceResult.data) {
        const appearance = appearanceResult.data

        setLayout({
          primaryColor: appearance.primary_color ?? defaultLayout.primaryColor,
          backgroundColor: appearance.background_color ?? defaultLayout.backgroundColor,
          textColor: appearance.text_color ?? defaultLayout.textColor,
          accentColor: appearance.accent_color ?? defaultLayout.accentColor,
          fontFamily: appearance.font_family ?? defaultLayout.fontFamily,
          heroLayout: appearance.hero_layout ?? defaultLayout.heroLayout,
          containerWidth: appearance.container_width ?? defaultLayout.containerWidth,
        })
      }

      setLoading(false)
    }

    void loadPageData()

    return () => {
      isMounted = false
    }
  }, [category])

  const portfolioStyles = {
    '--portfolio-primary': layout.primaryColor,
    '--portfolio-background': layout.backgroundColor,
    '--portfolio-text': layout.textColor,
    '--portfolio-accent': layout.accentColor,
    '--portfolio-font': layout.fontFamily,
    '--portfolio-width': layout.containerWidth,
    backgroundColor: layout.backgroundColor,
    color: layout.textColor,
    fontFamily: layout.fontFamily,
    minHeight: '100vh',
  } as CSSProperties

  return (
    <main style={portfolioStyles}>
      {/* Page Header */}
      <header className="border-b border-white/10">
        <div
          className="mx-auto flex items-center justify-between gap-4 px-6 py-5"
          style={{ maxWidth: layout.containerWidth }}
        >
          <a
            href="/#home"
            className="text-xl font-bold tracking-wide"
          >
            {profile.name}
            <span style={{ color: layout.accentColor }}>.</span>
          </a>

          <a
            href="/#projects"
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Portfolio
          </a>
        </div>
      </header>

      {/* Category Heading */}
      <section
        className="mx-auto px-6 pb-12 pt-20 sm:pt-28"
        style={{ maxWidth: layout.containerWidth }}
      >
        <p
          className="mb-4 text-sm font-semibold uppercase tracking-[0.3em]"
          style={{ color: layout.accentColor }}
        >
          Selected Work
        </p>

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              {category}
              <span style={{ color: layout.accentColor }}>.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 opacity-65 sm:text-lg">
              {category === 'Photography'
                ? 'A collection of photographs capturing moments, stories and creative perspectives.'
                : 'A collection of cinematic projects, visual storytelling and filmmaking work.'}
            </p>
          </div>

          <p className="text-sm opacity-50">
            {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
          </p>
        </div>
      </section>

      {/* Projects Grid */}
      <section
        className="mx-auto min-h-[40vh] px-6 pb-24"
        style={{ maxWidth: layout.containerWidth }}
      >
        {loading ? (
          <p className="py-16 text-center text-sm opacity-60">
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-white/10 px-6 py-20 text-center">
            <h2 className="text-xl font-semibold">
              No projects available yet
            </h2>
            <p className="mt-3 text-sm opacity-60">
              Projects in this collection will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2">
            {projects.map((project, index) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition duration-300 hover:-translate-y-1 hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-[#d5a85c]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white/5">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      loading={index < 2 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm opacity-30">
                      No project image
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

                  <span className="absolute bottom-5 left-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                    {category}
                  </span>

                  <ArrowUpRight
                    className="absolute bottom-5 right-5 text-white transition duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    size={22}
                  />
                </div>

                <div className="p-6">
                  <h2 className="text-xl font-semibold">
                    {project.title}
                  </h2>

                  {project.description && (
                    <p className="mt-3 text-sm leading-6 opacity-65">
                      {project.description}
                    </p>
                  )}

                  {project.technologies.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map(technology => (
                        <span
                          key={technology}
                          className="rounded-full border border-white/10 px-3 py-1 text-xs opacity-70"
                        >
                          {technology}
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold transition group-hover:gap-3"
                    style={{ color: layout.accentColor }}
                  >
                    View Details
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer
        profile={profile}
        socialLinks={socialLinks}
      />
    </main>
  )
}