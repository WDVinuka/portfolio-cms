import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { FaGithub } from 'react-icons/fa'
import { supabase } from '../lib/supabase'

interface ProjectDetails {
  id: string
  title: string
  category: string
  description: string
  image: string
  gallery_images: string[]
  technologies: string[]
  project_url: string
  github_url: string
  featured: boolean
}

function ProjectDetailsPage() {
  const { projectId } = useParams()

  const [project, setProject] = useState<ProjectDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedImage, setSelectedImage] = useState<number | null>(null)

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectId) {
        setError('Project not found.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data, error: projectError } = await supabase
        .from('projects')
        .select(
          'id, title, category, description, image, gallery_images, technologies, project_url, github_url, featured'
        )
        .eq('id', projectId)
        .eq('is_visible', true)
        .maybeSingle()

      if (projectError) {
        console.error('Error fetching project:', projectError)
        setError('Unable to load this project. Please try again later.')
        setLoading(false)
        return
      }

      if (!data) {
        setError('This project could not be found.')
        setLoading(false)
        return
      }

      setProject({
        ...data,
        gallery_images: data.gallery_images ?? [],
        technologies: data.technologies ?? [],
        image: data.image ?? '',
        description: data.description ?? '',
        project_url: data.project_url ?? '',
        github_url: data.github_url ?? '',
      })

      setLoading(false)
    }

    fetchProject()
  }, [projectId])

  // Load appearance settings when this page is opened directly.
  useEffect(() => {
    const fetchAppearance = async () => {
      const { data } = await supabase
        .from('site_settings')
        .select(
          'primary_color, background_color, text_color, accent_color, font_family, container_width'
        )
        .maybeSingle()

      if (data) {
        const root = document.documentElement

        root.style.setProperty(
          '--portfolio-primary',
          data.primary_color || '#101116'
        )
        root.style.setProperty(
          '--portfolio-background',
          data.background_color || '#101116'
        )
        root.style.setProperty(
          '--portfolio-text',
          data.text_color || '#e8eaf0'
        )
        root.style.setProperty(
          '--portfolio-accent',
          data.accent_color || '#d5a85c'
        )
        root.style.setProperty(
          '--portfolio-font',
          data.font_family || 'Inter'
        )
        root.style.setProperty(
          '--portfolio-width',
          data.container_width || '1200px'
        )
      }
    }

    fetchAppearance()
  }, [])

  const backPath =
    project?.category?.toLowerCase() === 'photography'
      ? '/photography'
      : '/cinematography'

  const galleryImages = project
    ? project.gallery_images.filter(Boolean)
    : []

  const closeLightbox = () => setSelectedImage(null)

  const showPreviousImage = () => {
    if (selectedImage === null) return

    setSelectedImage(
      selectedImage === 0 ? galleryImages.length - 1 : selectedImage - 1
    )
  }

  const showNextImage = () => {
    if (selectedImage === null) return

    setSelectedImage(
      selectedImage === galleryImages.length - 1 ? 0 : selectedImage + 1
    )
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[var(--portfolio-background,#101116)] text-[var(--portfolio-text,#e8eaf0)]">
        <p className="text-sm tracking-widest uppercase opacity-60">
          Loading project...
        </p>
      </main>
    )
  }

  if (error || !project) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[var(--portfolio-background,#101116)] px-6 text-center text-[var(--portfolio-text,#e8eaf0)]">
        <h1 className="text-2xl font-semibold">
          {error || 'Project not found'}
        </h1>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--portfolio-accent,#d5a85c)] hover:opacity-75 transition"
        >
          <ArrowLeft size={16} />
          Back to portfolio
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[var(--portfolio-background,#101116)] text-[var(--portfolio-text,#e8eaf0)]">
      <div
        className="mx-auto px-6 py-10 md:px-10 lg:px-12"
        style={{ maxWidth: 'var(--portfolio-width, 1200px)' }}
      >
        {/* Back navigation */}
        <Link
          to={backPath}
          className="mb-10 inline-flex items-center gap-2 text-sm opacity-60 transition hover:opacity-100"
        >
          <ArrowLeft size={17} />
          Back to {project.category}
        </Link>

        {/* Project heading */}
        <section className="mb-10">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--portfolio-accent,#d5a85c)]">
              {project.category}
            </span>

            {project.featured && (
              <span className="rounded-full border border-[var(--portfolio-accent,#d5a85c)]/40 px-3 py-1 text-[10px] uppercase tracking-wider text-[var(--portfolio-accent,#d5a85c)]">
                Featured
              </span>
            )}
          </div>

          <h1 className="mb-5 text-4xl font-semibold leading-tight md:text-6xl">
            {project.title}
          </h1>

          {project.description && (
            <p className="max-w-3xl whitespace-pre-line text-base leading-8 opacity-65 md:text-lg">
              {project.description}
            </p>
          )}
        </section>

        {/* Cover image */}
        {project.image && (
          <section className="mb-16">
            <img
              src={project.image}
              alt={project.title}
              className="max-h-[750px] w-full rounded-lg object-cover"
            />
          </section>
        )}

        {/* Gallery */}
        {galleryImages.length > 0 && (
          <section className="mb-16">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.25em] text-[var(--portfolio-accent,#d5a85c)]">
                  Project Gallery
                </p>
                <h2 className="text-2xl font-semibold md:text-3xl">
                  A closer look
                </h2>
              </div>

              <span className="text-sm opacity-50">
                {galleryImages.length} images
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className="group overflow-hidden rounded-lg bg-white/5 text-left"
                  aria-label={`View gallery image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${project.title} - Gallery image ${index + 1}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Technologies */}
        {project.technologies.length > 0 && (
          <section className="mb-14 border-t border-white/10 pt-8">
            <h2 className="mb-5 text-xs uppercase tracking-[0.25em] opacity-50">
              Technologies / Tools
            </h2>

            <div className="flex flex-wrap gap-3">
              {project.technologies.map((technology, index) => (
                <span
                  key={`${technology}-${index}`}
                  className="rounded-full border border-white/15 px-4 py-2 text-sm opacity-80"
                >
                  {technology}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* External links */}
        {(project.project_url || project.github_url) && (
          <section className="flex flex-wrap gap-4 border-t border-white/10 pt-8">
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--portfolio-accent,#d5a85c)] px-6 py-3 text-sm font-medium text-black transition hover:opacity-80"
              >
                View Project
                <ArrowUpRight size={17} />
              </a>
            )}

            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm transition hover:bg-white/10"
              >
                <FaGithub size={17} />
                GitHub
                <ArrowUpRight size={15} />
              </a>
            )}
          </section>
        )}
      </div>

      {/* Image lightbox */}
      {selectedImage !== null && galleryImages[selectedImage] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
            aria-label="Close image viewer"
          >
            <X size={22} />
          </button>

          {galleryImages.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                showPreviousImage()
              }}
              className="absolute left-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 md:left-8"
              aria-label="Previous image"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          <img
            src={galleryImages[selectedImage]}
            alt={`${project.title} - Gallery image ${selectedImage + 1}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded object-contain"
          />

          {galleryImages.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                showNextImage()
              }}
              className="absolute right-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 md:right-8"
              aria-label="Next image"
            >
              <ChevronRight size={26} />
            </button>
          )}

          <p className="absolute bottom-5 text-sm text-white/60">
            {selectedImage + 1} / {galleryImages.length}
          </p>
        </div>
      )}
    </main>
  )
}

export default ProjectDetailsPage