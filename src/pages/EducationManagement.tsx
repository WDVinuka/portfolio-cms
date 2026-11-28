import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

interface EducationRecord {
  id: string
  institution: string
  qualification: string
  period: string
  description: string
  display_order: number
  is_visible: boolean
}

interface EducationForm {
  institution: string
  qualification: string
  period: string
  description: string
  display_order: number
  is_visible: boolean
}

const emptyForm: EducationForm = {
  institution: '',
  qualification: '',
  period: '',
  description: '',
  display_order: 0,
  is_visible: true,
}

export default function EducationManagement() {
  const [education, setEducation] = useState<EducationRecord[]>([])
  const [form, setForm] = useState<EducationForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const loadEducation = async () => {
    const { data, error } = await supabase
        .from('education')
        .select(
        'id, institution, qualification, period, description, display_order, is_visible',
        )
        .order('display_order', { ascending: true })

    if (error) {
        setErrorMessage(`Unable to load education: ${error.message}`)
        setLoading(false)
        return
    }

  setEducation(data ?? [])
  setLoading(false)
}

  useEffect(() => {
    void loadEducation()
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setErrorMessage('')
  }

  const handleEdit = (item: EducationRecord) => {
    setEditingId(item.id)
    setForm({
      institution: item.institution,
      qualification: item.qualification,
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
      const educationData = {
        institution: form.institution.trim(),
        qualification: form.qualification.trim(),
        period: form.period.trim(),
        description: form.description.trim(),
        display_order: Number(form.display_order),
        is_visible: form.is_visible,
      }

      if (
        !educationData.institution ||
        !educationData.qualification ||
        !educationData.period
      ) {
        throw new Error(
          'Please complete the institution, qualification, and period fields.',
        )
      }

      if (educationData.display_order < 0) {
        throw new Error('Display order cannot be negative.')
      }

      if (editingId) {
        const { error } = await supabase
          .from('education')
          .update(educationData)
          .eq('id', editingId)

        if (error) throw error

        setMessage('Education record updated successfully.')
      } else {
        const { error } = await supabase
          .from('education')
          .insert(educationData)

        if (error) throw error

        setMessage('Education record added successfully.')
      }

      setForm(emptyForm)
      setEditingId(null)
      await loadEducation()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save education record.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this education record?',
    )

    if (!confirmed) return

    setMessage('')
    setErrorMessage('')

    const { error } = await supabase
      .from('education')
      .delete()
      .eq('id', id)

    if (error) {
      setErrorMessage(`Unable to delete record: ${error.message}`)
      return
    }

    if (editingId === id) resetForm()

    setEducation(current =>
      current.filter(item => item.id !== id),
    )
    setMessage('Education record deleted successfully.')
  }

  const handleVisibility = async (item: EducationRecord) => {
    setMessage('')
    setErrorMessage('')

    const { error } = await supabase
      .from('education')
      .update({ is_visible: !item.is_visible })
      .eq('id', item.id)

    if (error) {
      setErrorMessage(`Unable to update visibility: ${error.message}`)
      return
    }

    setEducation(current =>
      current.map(record =>
        record.id === item.id
          ? { ...record, is_visible: !record.is_visible }
          : record,
      ),
    )

    setMessage('Education visibility updated successfully.')
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Education Management
          </h1>
          <p className="mt-2 text-gray-400">
            Manage the education history displayed in the public Resume section.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {editingId ? 'Edit Education' : 'Add Education'}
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
                  htmlFor="institution"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Institution
                </label>
                <input
                  id="institution"
                  value={form.institution}
                  onChange={event =>
                    setForm({ ...form, institution: event.target.value })
                  }
                  placeholder="e.g. University name"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="qualification"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Qualification
                </label>
                <input
                  id="qualification"
                  value={form.qualification}
                  onChange={event =>
                    setForm({ ...form, qualification: event.target.value })
                  }
                  placeholder="e.g. BSc in Computer Science"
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
                  placeholder="e.g. 2023 - 2027"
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
                placeholder="Describe this education experience..."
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
              Show this education record on the public website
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
                  ? 'Update Education'
                  : 'Add Education'}
            </button>
          </form>
        </div>

        {message && (
          <p className="text-sm text-green-400">{message}</p>
        )}

        {errorMessage && (
          <p className="text-sm text-red-400">{errorMessage}</p>
        )}

        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <h2 className="mb-6 text-xl font-semibold text-white">
            Education Records ({education.length})
          </h2>

          {loading ? (
            <p className="text-gray-400">Loading education records...</p>
          ) : education.length === 0 ? (
            <p className="text-gray-400">
              No education records added yet.
            </p>
          ) : (
            <div className="space-y-4">
              {education.map(item => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#101116] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-white">
                      {item.qualification}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {item.institution}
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
                      aria-label={`Edit ${item.qualification}`}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      aria-label={`Delete ${item.qualification}`}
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