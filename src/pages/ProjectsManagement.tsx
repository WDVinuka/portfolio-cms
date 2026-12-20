import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react'
import {
  Pencil,
  Plus,
  Trash2,
  X,
  Upload,
  Images,
} from 'lucide-react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

interface ProjectRecord {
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
  display_order: number
  is_visible: boolean
}

interface ProjectForm {
  title: string
  category: string
  description: string
  image: string
  gallery_images: string[]
  technologies: string
  project_url: string
  github_url: string
  featured: boolean
  display_order: number
  is_visible: boolean
}

const PROJECT_CATEGORIES = ['Photography', 'Cinematography']

const emptyForm: ProjectForm = {
  title: '',
  category: 'Photography',
  description: '',
  image: '',
  gallery_images: [],
  technologies: '',
  project_url: '#',
  github_url: '#',
  featured: false,
  display_order: 0,
  is_visible: true,
}

const fetchProjects = async (): Promise<ProjectRecord[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, title, category, description, image, gallery_images, technologies, project_url, github_url, featured, display_order, is_visible',
    )
    .order('display_order', { ascending: true })

  if (error) throw error

  return (data ?? []).map(project => ({
    ...project,
    gallery_images: project.gallery_images ?? [],
  }))
}

export default function ProjectsManagement() {
  const [projects, setProjects] = useState<ProjectRecord[]>([])
  const [form, setForm] = useState<ProjectForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    fetchProjects()
      .then(data => {
        if (isMounted) setProjects(data)
      })
      .catch(error => {
        if (isMounted) {
          setErrorMessage(
            `Unable to load projects: ${
              error instanceof Error ? error.message : 'Unknown error'
            }`,
          )
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setErrorMessage('')
  }

  const handleEdit = (project: ProjectRecord) => {
    setEditingId(project.id)

    setForm({
      title: project.title,
      category: project.category,
      description: project.description,
      image: project.image,
      gallery_images: project.gallery_images ?? [],
      technologies: project.technologies.join(', '),
      project_url: project.project_url,
      github_url: project.github_url,
      featured: project.featured,
      display_order: project.display_order,
      is_visible: project.is_visible,
    })

    setMessage('')
    setErrorMessage('')
  }

  const validateImage = (file: File) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      throw new Error(`${file.name}: Please use JPEG, PNG, or WebP images.`)
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error(`${file.name}: Image size must be less than 5 MB.`)
    }
  }

  const uploadImage = async (file: File, prefix: string) => {
    const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-')
    const filePath = `projects/${prefix}-${Date.now()}-${safeFileName}`

    const { error } = await supabase.storage
      .from('portfolio-images')
      .upload(filePath, file)

    if (error) throw error

    const { data } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    setMessage('')
    setErrorMessage('')

    try {
      validateImage(file)
      setUploadingImage(true)

      const imageUrl = await uploadImage(file, 'cover')

      setForm(current => ({
        ...current,
        image: imageUrl,
      }))

      setMessage('Cover image uploaded. Save the project to keep the URL.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to upload project image.',
      )
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  const handleGalleryUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? [])

    if (files.length === 0) return

    setMessage('')
    setErrorMessage('')

    try {
      files.forEach(validateImage)
      setUploadingGallery(true)

      let uploadedCount = 0

      for (const file of files) {
        const imageUrl = await uploadImage(file, 'gallery')

        setForm(current => ({
          ...current,
          gallery_images: [...current.gallery_images, imageUrl],
        }))

        uploadedCount += 1
      }

      setMessage(
        `${uploadedCount} gallery image(s) uploaded. Save the project to keep them.`,
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to upload gallery images.',
      )
    } finally {
      setUploadingGallery(false)
      event.target.value = ''
    }
  }

  const removeGalleryImage = (index: number) => {
    setForm(current => ({
      ...current,
      gallery_images: current.gallery_images.filter(
        (_, imageIndex) => imageIndex !== index,
      ),
    }))
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')
    setErrorMessage('')

    try {
      const projectData = {
        title: form.title.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        gallery_images: form.gallery_images,
        technologies: form.technologies
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),
        project_url: form.project_url.trim() || '#',
        github_url: form.github_url.trim() || '#',
        featured: form.featured,
        display_order: Number(form.display_order),
        is_visible: form.is_visible,
      }

      if (
        !projectData.title ||
        !projectData.category ||
        !projectData.description
      ) {
        throw new Error(
          'Please complete the title, category, and description fields.',
        )
      }

      if (!projectData.image) {
        throw new Error('Please upload a project image or provide an image URL.')
      }

      if (
        !Number.isInteger(projectData.display_order) ||
        projectData.display_order < 0
      ) {
        throw new Error('Display order must be a non-negative whole number.')
      }

      if (editingId) {
        const { error } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', editingId)

        if (error) throw error

        setMessage('Project updated successfully.')
      } else {
        const { error } = await supabase
          .from('projects')
          .insert(projectData)

        if (error) throw error

        setMessage('Project added successfully.')
      }

      const updatedProjects = await fetchProjects()
      setProjects(updatedProjects)

      setForm(emptyForm)
      setEditingId(null)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save project.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project?',
    )

    if (!confirmed) return

    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)

      if (error) throw error

      if (editingId === id) resetForm()

      setProjects(current =>
        current.filter(project => project.id !== id),
      )

      setMessage('Project deleted successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to delete project.',
      )
    }
  }

  const handleVisibility = async (project: ProjectRecord) => {
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('projects')
        .update({ is_visible: !project.is_visible })
        .eq('id', project.id)

      if (error) throw error

      setProjects(current =>
        current.map(item =>
          item.id === project.id
            ? { ...item, is_visible: !item.is_visible }
            : item,
        ),
      )

      setMessage('Project visibility updated successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to update project visibility.',
      )
    }
  }

  const handleFeatured = async (project: ProjectRecord) => {
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('projects')
        .update({ featured: !project.featured })
        .eq('id', project.id)

      if (error) throw error

      setProjects(current =>
        current.map(item =>
          item.id === project.id
            ? { ...item, featured: !item.featured }
            : item,
        ),
      )

      setMessage('Featured status updated successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to update featured status.',
      )
    }
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Projects Management
          </h1>
          <p className="mt-2 text-gray-400">
            Manage portfolio projects, images, technologies, and links.
          </p>
        </div>

        {/* Add/Edit form */}
        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {editingId ? 'Edit Project' : 'Add Project'}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="title" className="mb-2 block text-sm text-gray-300">
                  Project Title
                </label>
                <input
                  id="title"
                  value={form.title}
                  onChange={event =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Portfolio Website"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label htmlFor="category" className="mb-2 block text-sm text-gray-300">
                  Category
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={event =>
                    setForm({ ...form, category: event.target.value })
                  }
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                >
                  {!PROJECT_CATEGORIES.includes(form.category) && form.category && (
                    <option value={form.category}>
                      {form.category} (Existing category)
                    </option>
                  )}

                  {PROJECT_CATEGORIES.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-gray-500">
                  Choose whether this project belongs to Photography or Cinematography.
                </p>
              </div>

              <div>
                <label htmlFor="project-url" className="mb-2 block text-sm text-gray-300">
                  Live Project URL
                </label>
                <input
                  id="project-url"
                  type="url"
                  value={form.project_url === '#' ? '' : form.project_url}
                  onChange={event =>
                    setForm({ ...form, project_url: event.target.value || '#' })
                  }
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label htmlFor="github-url" className="mb-2 block text-sm text-gray-300">
                  GitHub URL
                </label>
                <input
                  id="github-url"
                  type="url"
                  value={form.github_url === '#' ? '' : form.github_url}
                  onChange={event =>
                    setForm({ ...form, github_url: event.target.value || '#' })
                  }
                  placeholder="https://github.com/username/project"
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label htmlFor="display-order" className="mb-2 block text-sm text-gray-300">
                  Display Order
                </label>
                <input
                  id="display-order"
                  type="number"
                  min="0"
                  step="1"
                  value={form.display_order}
                  onChange={event =>
                    setForm({
                      ...form,
                      display_order: Number(event.target.value),
                    })
                  }
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="mb-2 block text-sm text-gray-300">
                Description
              </label>
              <textarea
                id="description"
                value={form.description}
                onChange={event =>
                  setForm({ ...form, description: event.target.value })
                }
                rows={4}
                placeholder="Describe your project..."
                required
                className="w-full resize-y rounded-lg border border-white/10 bg-[#101116] p-3 leading-7 text-white outline-none focus:border-[#d5a85c]"
              />
            </div>

            <div>
              <label htmlFor="technologies" className="mb-2 block text-sm text-gray-300">
                Technologies
              </label>
              <input
                id="technologies"
                value={form.technologies}
                onChange={event =>
                  setForm({ ...form, technologies: event.target.value })
                }
                placeholder="React, TypeScript, Tailwind CSS"
                className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
              />
              <p className="mt-2 text-xs text-gray-500">
                Separate technologies using commas.
              </p>
            </div>

            {/* Cover image upload */}
            <div>
              <label htmlFor="project-image" className="mb-2 block text-sm text-gray-300">
                Project Cover Image
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="project-image"
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                >
                  <Upload size={17} />
                  {uploadingImage ? 'Uploading...' : 'Upload Cover Image'}
                </label>

                <input
                  id="project-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />

                <span className="text-xs text-gray-500">
                  JPEG, PNG or WebP. Maximum 5 MB.
                </span>
              </div>

              <input
                type="url"
                value={form.image}
                onChange={event =>
                  setForm({ ...form, image: event.target.value })
                }
                placeholder="Or paste an image URL"
                className="mt-3 w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
              />

              {form.image && (
                <img
                  src={form.image}
                  alt="Project cover preview"
                  className="mt-4 aspect-video w-full max-w-sm rounded-lg border border-white/10 object-cover"
                />
              )}
            </div>

            {/* Gallery image upload */}
            <div className="border-t border-white/10 pt-6">
              <div className="mb-3">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                  <Images size={20} className="text-[#d5a85c]" />
                  Project Gallery
                </h3>
                <p className="mt-1 text-sm text-gray-400">
                  Upload multiple images to display on the project's detail page.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="gallery-images"
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                >
                  <Upload size={17} />
                  {uploadingGallery ? 'Uploading Images...' : 'Upload Gallery Images'}
                </label>

                <input
                  id="gallery-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleGalleryUpload}
                  disabled={uploadingGallery}
                  className="hidden"
                />

                <span className="text-xs text-gray-500">
                  Select multiple images. Each image must be 5 MB or less.
                </span>
              </div>

              {form.gallery_images.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {form.gallery_images.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="group relative overflow-hidden rounded-xl border border-white/10"
                    >
                      <img
                        src={image}
                        alt={`Gallery image ${index + 1}`}
                        className="aspect-square w-full object-cover"
                      />

                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 px-3 py-2">
                        <span className="text-xs text-white">
                          Image {index + 1}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeGalleryImage(index)}
                          aria-label={`Remove gallery image ${index + 1}`}
                          className="rounded-md p-1 text-white transition hover:bg-red-500"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/10 p-8 text-center">
                  <Images size={30} className="mx-auto text-gray-500" />
                  <p className="mt-2 text-sm text-gray-400">
                    No gallery images added yet.
                  </p>
                </div>
              )}

              <p className="mt-3 text-xs text-gray-500">
                {form.gallery_images.length} gallery image(s) selected.
                Removing an image here removes it from the project record when you save.
              </p>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-3 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={event =>
                    setForm({ ...form, featured: event.target.checked })
                  }
                  className="h-4 w-4 accent-[#d5a85c]"
                />
                Featured Project
              </label>

              <label className="flex items-center gap-3 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={event =>
                    setForm({ ...form, is_visible: event.target.checked })
                  }
                  className="h-4 w-4 accent-[#d5a85c]"
                />
                Show on public website
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || uploadingImage || uploadingGallery}
              className="flex items-center gap-2 rounded-lg bg-[#d5a85c] px-6 py-3 font-semibold text-[#101116] transition hover:bg-[#e5b96e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {editingId ? <Pencil size={17} /> : <Plus size={18} />}
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Project'
                  : 'Add Project'}
            </button>
          </form>
        </div>

        {message && <p className="text-sm text-green-400">{message}</p>}
        {errorMessage && <p className="text-sm text-red-400">{errorMessage}</p>}

        {/* Project list */}
        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <h2 className="mb-6 text-xl font-semibold text-white">
            Projects ({projects.length})
          </h2>

          {loading ? (
            <p className="text-gray-400">Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="text-gray-400">No projects added yet.</p>
          ) : (
            <div className="space-y-4">
              {projects.map(project => (
                <div
                  key={project.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#101116] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-20 w-28 rounded-lg object-cover"
                    />

                    <div className="min-w-0">
                      <h3 className="font-semibold text-white">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {project.category}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                          Order: {project.display_order}
                        </span>

                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                          {project.gallery_images?.length ?? 0} Gallery Images
                        </span>

                        <span className={`rounded-full px-3 py-1 text-xs ${
                          project.is_visible
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-gray-500/10 text-gray-400'
                        }`}>
                          {project.is_visible ? 'Visible' : 'Hidden'}
                        </span>

                        {project.featured && (
                          <span className="rounded-full bg-[#d5a85c]/10 px-3 py-1 text-xs text-[#d5a85c]">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleVisibility(project)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      {project.is_visible ? 'Hide' : 'Show'}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleFeatured(project)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      {project.featured ? 'Unfeature' : 'Feature'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(project)}
                      aria-label={`Edit ${project.title}`}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(project.id)}
                      aria-label={`Delete ${project.title}`}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 hover:border-red-500 hover:text-red-400"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}