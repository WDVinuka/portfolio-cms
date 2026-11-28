import { useEffect, useState, type FormEvent } from 'react'
import { Save, Loader2, User, Upload, FileText } from 'lucide-react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

interface ProfileForm {
  name: string
  designation: string
  tagline: string
  profile_image: string
  about_image: string
  email: string
  phone: string
  location: string
  cv_url: string
}

type UploadField = 'profile_image' | 'about_image' | 'cv_url'

const emptyProfile: ProfileForm = {
  name: '',
  designation: '',
  tagline: '',
  profile_image: '',
  about_image: '',
  email: '',
  phone: '',
  location: '',
  cv_url: '',
}

const fields: {
  name: keyof ProfileForm
  label: string
  placeholder: string
  type?: string
}[] = [
  { name: 'name', label: 'Full Name', placeholder: 'Enter full name' },
  {
    name: 'designation',
    label: 'Professional Designation',
    placeholder: 'e.g. Software Engineer',
  },
  {
    name: 'tagline',
    label: 'Tagline',
    placeholder: 'A short introduction',
  },
  {
    name: 'email',
    label: 'Email Address',
    placeholder: 'Enter email address',
    type: 'email',
  },
  {
    name: 'phone',
    label: 'Phone Number',
    placeholder: 'Enter phone number',
    type: 'tel',
  },
  {
    name: 'location',
    label: 'Location',
    placeholder: 'Enter location',
  },
]

export default function ProfileManagement() {
  const [profileId, setProfileId] = useState<string | null>(null)
  const [form, setForm] = useState<ProfileForm>(emptyProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<UploadField | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true)
      setError('')

      try {
        const { data, error } = await supabase
          .from('profile')
          .select(
            'id, name, designation, tagline, profile_image, about_image, email, phone, location, cv_url',
          )
          .limit(1)
          .maybeSingle()

        if (error) throw error

        if (data) {
          setProfileId(data.id)
          setForm({
            name: data.name ?? '',
            designation: data.designation ?? '',
            tagline: data.tagline ?? '',
            profile_image: data.profile_image ?? '',
            about_image: data.about_image ?? '',
            email: data.email ?? '',
            phone: data.phone ?? '',
            location: data.location ?? '',
            cv_url: data.cv_url ?? '',
          })
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load profile information.',
        )
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [])

  const handleChange = (field: keyof ProfileForm, value: string) => {
    setForm(current => ({
      ...current,
      [field]: value,
    }))
    setSuccess('')
  }

  const handleUpload = async (
    field: UploadField,
    file: File | undefined,
  ) => {
    if (!file) return

    setError('')
    setSuccess('')

    const isDocument = field === 'cv_url'
    const allowedTypes = isDocument
      ? ['application/pdf']
      : ['image/jpeg', 'image/png', 'image/webp']

    const maxSize = isDocument ? 10 * 1024 * 1024 : 5 * 1024 * 1024

    if (!allowedTypes.includes(file.type)) {
      setError(
        isDocument
          ? 'Please select a PDF file.'
          : 'Please select a JPG, PNG or WebP image.',
      )
      return
    }

    if (file.size > maxSize) {
      setError(
        isDocument
          ? 'The CV file must be smaller than 10 MB.'
          : 'The image must be smaller than 5 MB.',
      )
      return
    }

    const bucket = isDocument
      ? 'portfolio-documents'
      : 'portfolio-images'

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const filePath = `profile/${field}-${Date.now()}-${safeFileName}`

    setUploading(field)

    try {
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath)

      handleChange(field, data.publicUrl)

      setSuccess(
        'File uploaded successfully. Click Save Profile to save the changes.',
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'File upload failed.',
      )
    } finally {
      setUploading(null)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const profileData = {
        ...form,
        updated_at: new Date().toISOString(),
      }

      if (profileId) {
        const { error } = await supabase
          .from('profile')
          .update(profileData)
          .eq('id', profileId)

        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('profile')
          .insert(profileData)
          .select('id')
          .single()

        if (error) throw error

        setProfileId(data.id)
      }

      setSuccess('Profile information saved successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save profile information.',
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex min-h-64 items-center justify-center gap-3 text-gray-400">
          <Loader2 className="animate-spin" size={20} />
          Loading profile...
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-[#d5a85c]/10 p-3 text-[#d5a85c]">
          <User size={24} />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Profile Management</h2>
          <p className="mt-1 text-sm text-gray-400">
            Update personal information, images and CV.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-6 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400"
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="space-y-8">
          <section className="rounded-xl border border-white/10 bg-[#171820] p-6 md:p-8">
            <h3 className="mb-6 text-lg font-semibold">
              Personal Information
            </h3>

            <div className="grid gap-6 md:grid-cols-2">
              {fields.map(field => (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-medium text-gray-300"
                  >
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    type={field.type ?? 'text'}
                    value={form[field.name]}
                    onChange={event =>
                      handleChange(field.name, event.target.value)
                    }
                    placeholder={field.placeholder}
                    className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#d5a85c]"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#171820] p-6 md:p-8">
            <h3 className="mb-6 text-lg font-semibold">
              Portfolio Images
            </h3>

            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <label className="mb-3 block text-sm font-medium text-gray-300">
                  Profile Photo
                </label>

                {form.profile_image && (
                  <img
                    src={form.profile_image}
                    alt="Profile preview"
                    className="mb-4 h-40 w-40 rounded-xl object-cover"
                  />
                )}

                <label
                  htmlFor="profile-image-upload"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#101116] px-4 py-4 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                >
                  {uploading === 'profile_image' ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Upload size={18} />
                  )}
                  {uploading === 'profile_image'
                    ? 'Uploading...'
                    : 'Upload Profile Photo'}
                </label>

                <input
                  id="profile-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading !== null}
                  onChange={event => {
                    void handleUpload(
                      'profile_image',
                      event.target.files?.[0],
                    )
                    event.target.value = ''
                  }}
                />

                <p className="mt-2 text-xs text-gray-500">
                  JPG, PNG or WebP. Maximum 5 MB.
                </p>
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-gray-300">
                  About Section Photo
                </label>

                {form.about_image && (
                  <img
                    src={form.about_image}
                    alt="About preview"
                    className="mb-4 h-40 w-40 rounded-xl object-cover"
                  />
                )}

                <label
                  htmlFor="about-image-upload"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#101116] px-4 py-4 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                >
                  {uploading === 'about_image' ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Upload size={18} />
                  )}
                  {uploading === 'about_image'
                    ? 'Uploading...'
                    : 'Upload About Photo'}
                </label>

                <input
                  id="about-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading !== null}
                  onChange={event => {
                    void handleUpload(
                      'about_image',
                      event.target.files?.[0],
                    )
                    event.target.value = ''
                  }}
                />

                <p className="mt-2 text-xs text-gray-500">
                  JPG, PNG or WebP. Maximum 5 MB.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#171820] p-6 md:p-8">
            <h3 className="mb-6 text-lg font-semibold">
              CV / Résumé
            </h3>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <FileText className="text-[#d5a85c]" size={28} />
                <div>
                  <p className="text-sm font-medium text-white">
                    Portfolio CV
                  </p>
                  <p className="text-xs text-gray-500">
                    Upload your CV in PDF format.
                  </p>
                </div>
              </div>

              <label
                htmlFor="cv-upload"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
              >
                {uploading === 'cv_url' ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Upload size={18} />
                )}
                {uploading === 'cv_url' ? 'Uploading...' : 'Upload CV'}
              </label>

              <input
                id="cv-upload"
                type="file"
                accept="application/pdf"
                className="hidden"
                disabled={uploading !== null}
                onChange={event => {
                  void handleUpload('cv_url', event.target.files?.[0])
                  event.target.value = ''
                }}
              />
            </div>

            {form.cv_url && (
              <a
                href={form.cv_url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-sm text-[#d5a85c] hover:underline"
              >
                View uploaded CV
              </a>
            )}

            <p className="mt-2 text-xs text-gray-500">
              PDF only. Maximum 10 MB.
            </p>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading !== null}
              className="flex items-center gap-2 rounded-lg bg-[#d5a85c] px-6 py-3 text-sm font-semibold text-[#101116] transition hover:bg-[#e4b96e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </form>
    </AdminLayout>
  )
}