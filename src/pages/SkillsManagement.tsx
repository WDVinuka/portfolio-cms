import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

interface SkillRecord {
  id: string
  name: string
  category: string
  proficiency: number
  display_order: number
  is_visible: boolean
}

interface SkillForm {
  name: string
  category: string
  proficiency: number
  display_order: number
  is_visible: boolean
}

const emptyForm: SkillForm = {
  name: '',
  category: '',
  proficiency: 75,
  display_order: 0,
  is_visible: true,
}

export default function SkillsManagement() {
  const [skills, setSkills] = useState<SkillRecord[]>([])
  const [form, setForm] = useState<SkillForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const loadSkills = async () => {
    setLoading(true)
    setErrorMessage('')

    const { data, error } = await supabase
      .from('skills')
      .select('id, name, category, proficiency, display_order, is_visible')
      .order('display_order', { ascending: true })

    if (error) {
      setErrorMessage(`Unable to load skills: ${error.message}`)
      setLoading(false)
      return
    }

    setSkills(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    void loadSkills()
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setErrorMessage('')
  }

  const handleEdit = (skill: SkillRecord) => {
    setEditingId(skill.id)
    setForm({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      display_order: skill.display_order,
      is_visible: skill.is_visible,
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
      const skillData = {
        name: form.name.trim(),
        category: form.category.trim(),
        proficiency: Number(form.proficiency),
        display_order: Number(form.display_order),
        is_visible: form.is_visible,
      }

      if (!skillData.name || !skillData.category) {
        throw new Error('Please enter both a skill name and category.')
      }

      if (
        skillData.proficiency < 0 ||
        skillData.proficiency > 100
      ) {
        throw new Error('Proficiency must be between 0 and 100.')
      }

      if (editingId) {
        const { error } = await supabase
          .from('skills')
          .update(skillData)
          .eq('id', editingId)

        if (error) throw error

        setMessage('Skill updated successfully.')
      } else {
        const { error } = await supabase
          .from('skills')
          .insert(skillData)

        if (error) throw error

        setMessage('Skill added successfully.')
      }

      setForm(emptyForm)
      setEditingId(null)
      await loadSkills()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save skill.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this skill?',
    )

    if (!confirmed) return

    setMessage('')
    setErrorMessage('')

    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', id)

    if (error) {
      setErrorMessage(`Unable to delete skill: ${error.message}`)
      return
    }

    if (editingId === id) resetForm()

    setSkills(current => current.filter(skill => skill.id !== id))
    setMessage('Skill deleted successfully.')
  }

  const handleVisibility = async (skill: SkillRecord) => {
    setMessage('')
    setErrorMessage('')

    const { error } = await supabase
      .from('skills')
      .update({ is_visible: !skill.is_visible })
      .eq('id', skill.id)

    if (error) {
      setErrorMessage(`Unable to update visibility: ${error.message}`)
      return
    }

    setSkills(current =>
      current.map(item =>
        item.id === skill.id
          ? { ...item, is_visible: !item.is_visible }
          : item,
      ),
    )

    setMessage('Skill visibility updated successfully.')
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Skills Management
          </h1>
          <p className="mt-2 text-gray-400">
            Add, edit, organize, and manage the skills displayed on the public website.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {editingId ? 'Edit Skill' : 'Add New Skill'}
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
                  htmlFor="skill-name"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Skill Name
                </label>
                <input
                  id="skill-name"
                  value={form.name}
                  onChange={event =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. React"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="skill-category"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Category
                </label>
                <input
                  id="skill-category"
                  value={form.category}
                  onChange={event =>
                    setForm({ ...form, category: event.target.value })
                  }
                  placeholder="e.g. Frontend Development"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="skill-proficiency"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Proficiency ({form.proficiency}%)
                </label>
                <input
                  id="skill-proficiency"
                  type="number"
                  min="0"
                  max="100"
                  value={form.proficiency}
                  onChange={event =>
                    setForm({
                      ...form,
                      proficiency: Number(event.target.value),
                    })
                  }
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                />
              </div>

              <div>
                <label
                  htmlFor="skill-order"
                  className="mb-2 block text-sm text-gray-300"
                >
                  Display Order
                </label>
                <input
                  id="skill-order"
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
              Show this skill on the public website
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
                  ? 'Update Skill'
                  : 'Add Skill'}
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
            Existing Skills ({skills.length})
          </h2>

          {loading ? (
            <p className="text-gray-400">Loading skills...</p>
          ) : skills.length === 0 ? (
            <p className="text-gray-400">
              No skills added yet. Use the form above to add your first skill.
            </p>
          ) : (
            <div className="space-y-4">
              {skills.map(skill => (
                <div
                  key={skill.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#101116] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-white">
                        {skill.name}
                      </h3>

                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                        {skill.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          skill.is_visible
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-gray-500/10 text-gray-400'
                        }`}
                      >
                        {skill.is_visible ? 'Visible' : 'Hidden'}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-400">
                      Proficiency: {skill.proficiency}% · Order: {skill.display_order}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleVisibility(skill)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                    >
                      {skill.is_visible ? 'Hide' : 'Show'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(skill)}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
                      aria-label={`Edit ${skill.name}`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(skill.id)}
                      className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-red-500 hover:text-red-400"
                      aria-label={`Delete ${skill.name}`}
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