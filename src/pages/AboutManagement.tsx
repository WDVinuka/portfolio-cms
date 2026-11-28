import { useEffect, useState } from 'react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

export default function AboutManagement() {
  const [aboutId, setAboutId] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const loadAbout = async () => {
      setLoading(true)
      setErrorMessage('')

      const { data, error } = await supabase
        .from('about')
        .select('id, content')
        .limit(1)
        .maybeSingle()

      if (error) {
        setErrorMessage(
          `Unable to load About Me content: ${error.message}`,
        )
        setLoading(false)
        return
      }

      if (data) {
        setAboutId(data.id)
        setContent(data.content ?? '')
      }

      setLoading(false)
    }

    void loadAbout()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    setErrorMessage('')

    try {
      if (aboutId) {
        const { error } = await supabase
          .from('about')
          .update({
            content,
            updated_at: new Date().toISOString(),
          })
          .eq('id', aboutId)

        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('about')
          .insert({ content })
          .select('id')
          .single()

        if (error) throw error

        setAboutId(data.id)
      }

      setMessage('About Me content saved successfully.')
    } catch (error) {
      console.error('About Me save error:', error)

      setErrorMessage(
        `Unable to save About Me content: ${
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.'
        }`,
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            About Me
          </h1>

          <p className="mt-2 text-gray-400">
            Manage the description displayed in the public About section.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
          {loading ? (
            <p className="text-gray-400">
              Loading About Me content...
            </p>
          ) : (
            <>
              <label
                htmlFor="about-content"
                className="mb-3 block text-sm font-medium text-gray-300"
              >
                About Me Description
              </label>

              <textarea
                id="about-content"
                value={content}
                onChange={event => {
                  setContent(event.target.value)
                  setMessage('')
                  setErrorMessage('')
                }}
                rows={12}
                placeholder="Write a description about the portfolio owner..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#101116] p-4 leading-7 text-white outline-none transition focus:border-[#d5a85c]"
              />

              <p className="mt-2 text-xs text-gray-500">
                Line breaks will be preserved on the public website.
              </p>

              {message && (
                <p className="mt-4 text-sm text-green-400">
                  {message}
                </p>
              )}

              {errorMessage && (
                <p className="mt-4 text-sm text-red-400">
                  {errorMessage}
                </p>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="mt-6 rounded-lg bg-[#d5a85c] px-6 py-3 font-semibold text-[#101116] transition hover:bg-[#e5b96e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save About Me'}
              </button>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}