import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

interface ExperienceRecord {
  id: string
  company: string
  position: string
  period: string
  description: string
  display_order: number
  is_visible: boolean
}

interface ExperienceForm {
  company: string
  position: string
  period: string
  description: string
  display_order: number
  is_visible: boolean
}

const emptyForm: ExperienceForm = {
  company: '',
  position: '',
  period: '',
  description: '',
  display_order: 0,
  is_visible: true,
}

// Fetch records without updating React state.
const fetchExperience = async (): Promise<ExperienceRecord[]> => {
  const { data, error } = await supabase
    .from('experience')
    .select(
      'id, company, position, period, description, display_order, is_visible',
    )
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data ?? []
}

export default function ExperienceManagement() {
  const [experience, setExperience] = useState<ExperienceRecord[]>([])
  const [form, setForm] = useState<ExperienceForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Load experience records when the page opens.
  useEffect(() => {
    let isMounted = true

    fetchExperience()
      .then(data => {
        if (isMounted) {
          setExperience(data)
        }
      })
      .catch(error => {
        if (isMounted) {
          setErrorMessage(
            `Unable to load experience: ${
              error instanceof Error ? error.message : 'Unknown error'
            }`,
          )
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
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

  const handleEdit = (item: ExperienceRecord) => {
    setEditingId(item.id)

    setForm({
      company: item.company,
      position: item.position,
      period: item.period,
      description: item.description,
      display_order: item.display_order,
      is_visible: item.is_visible,
    })

    setMessage('')
    setErrorMessage('')
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')
    setErrorMessage('')

    try {
      const experienceData = {
        company: form.company.trim(),
        position: form.position.trim(),
        period: form.period.trim(),
        description: form.description.trim(),
        display_order: Number(form.display_order),
        is_visible: form.is_visible,
      }

      if (
        !experienceData.company ||
        !experienceData.position ||
        !experienceData.period
      ) {
        throw new Error(
          'Please complete the company, position, and period fields.',
        )
      }

      if (
        !Number.isInteger(experienceData.display_order) ||
        experienceData.display_order < 0
      ) {
        throw new Error('Display order must be a non-negative whole number.')
      }

      if (editingId) {
        const { error } = await supabase
          .from('experience')
          .update(experienceData)
          .eq('id', editingId)

        if (error) throw error

        setMessage('Experience record updated successfully.')
      } else {
        const { error } = await supabase
          .from('experience')
          .insert(experienceData)

        if (error) throw error

        setMessage('Experience record added successfully.')
      }

      const updatedExperience = await fetchExperience()
      setExperience(updatedExperience)

      setForm(emptyForm)
      setEditingId(null)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save experience record.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this experience record?',
    )

    if (!confirmed) return

    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('experience')
        .delete()
        .eq('id', id)

      if (error) throw error

      if (editingId === id) {
        resetForm()
      }

      setExperience(current =>
        current.filter(item => item.id !== id),
      )

      setMessage('Experience record deleted successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to delete experience record.',
      )
    }
  }

  const handleVisibility = async (item: ExperienceRecord) => {
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('experience')
        .update({ is_visible: !item.is_visible })
        .eq('id', item.id)

      if (error) throw error

      setExperience(current =>
        current.map(record =>
          record.id === item.id
            ? { ...record, is_visible: !record.is_visible }
            : record,
        ),
      )

      setMessage('Experience visibility updated successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to update experience visibility.',
      )
    }
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Page heading */}
        <div>
          <h1 className="text-3xl font-bold text-white">
            Experience Management
          </h1>

          <p className="mt-2 text-gray-400">
            Manage the professional experience displayed in the public
            Resume section.
          </p>
        </div>

        {/* Add/Edit form */}
        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {editingId ? 'Edit Experience' : 'Add Experience'}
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
                <label
                  htmlFor="company"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Company
                </label>

                <input
                  id="company"
                  value={form.company}
                  onChange={event =>
                    setForm({ ...form, company: event.target.value })
                  }
                  placeholder="e.g. ABC Technologies"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="position"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Position
                </label>

                <input
                  id="position"
                  value={form.position}
                  onChange={event =>
                    setForm({ ...form, position: event.target.value })
                  }
                  placeholder="e.g. Software Engineer"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="period"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Period
                </label>

                <input
                  id="period"
                  value={form.period}
                  onChange={event =>
                    setForm({ ...form, period: event.target.value })
                  }
                  placeholder="e.g. 2024 - Present"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="display-order"
                  className="mb-2 block text-sm text-gray-300"
                >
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
              <label
                htmlFor="description"
                className="mb-2 block text-sm text-gray-300"
              >
                Description
              </label>

              <textarea
                id="description"
                value={form.description}
                onChange={event =>
                  setForm({ ...form, description: event.target.value })
                }
                rows={4}
                placeholder="Describe the responsibilities and achievements..."
                className="w-full resize-y rounded-lg border border-white/10 bg-[#101116] p-3 leading-7 text-white outline-none focus:border-[#d5a85c]"
              />
            </div>

            <label className="flex items-center gap-3 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={form.is_visible}
                onChange={event =>
                  setForm({
                    ...form,
                    is_visible: event.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#d5a85c]"
              />

              Show this experience record on the public website
            </label>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[#d5a85c] px-6 py-3 font-semibold text-[#101116] transition hover:bg-[#e5b96e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {editingId ? <Pencil size={17} /> : <Plus size={18} />}

              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Experience'
                  : 'Add Experience'}
            </button>
          </form>
        </div>

        {/* Status messages */}
        {message && (
          <p className="text-sm text-green-400">{message}</p>
        )}

        {errorMessage && (
          <p className="text-sm text-red-400">{errorMessage}</p>
        )}

        {/* Experience records */}
        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <h2 className="mb-6 text-xl font-semibold text-white">
            Experience Records ({experience.length})
          </h2>

          {loading ? (
            <p className="text-gray-400">
              Loading experience records...
            </p>
          ) : experience.length === 0 ? (
            <p className="text-gray-400">
              No experience records added yet.
            </p>
          ) : (
            <div className="space-y-4">
              {experience.map(item => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#101116] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-white">
                      {item.position}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {item.company}
                    </p>

                    <p className="mt-1 text-sm text-[#d5a85c]">
                      {item.period}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                        Order: {item.display_order}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          item.is_visible
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-gray-500/10 text-gray-400'
                        }`}
                      >
                        {item.is_visible ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleVisibility(item)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      {item.is_visible ? 'Hide' : 'Show'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit ${item.position}`}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      aria-label={`Delete ${item.position}`}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-red-500 hover:text-red-400"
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