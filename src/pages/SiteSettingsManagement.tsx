import { useEffect, useState } from 'react'
import {
  Plus,
  Trash2,
  Save,
  Loader2,
  Settings,
  Eye,
  EyeOff,
  GripVertical,
  Link as LinkIcon,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { initialPortfolio } from '../data/portfolio'

interface SocialLinkRow {
  id: string
  platform: string
  url: string
  display_order: number
  is_visible: boolean
}

interface SectionRow {
  id: string
  section_key: string
  title: string
  is_visible: boolean
  display_order: number
}

const inputClass =
  'w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm text-white outline-none transition focus:border-[#d5a85c]'

const cardClass =
  'rounded-xl border border-white/10 bg-[#191a20] p-5'

export default function SiteSettingsManagement() {
  const [socialLinks, setSocialLinks] = useState<SocialLinkRow[]>([])
  const [sections, setSections] = useState<SectionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [newPlatform, setNewPlatform] = useState('')
  const [newUrl, setNewUrl] = useState('')

  useEffect(() => {
    let active = true

    const loadSettings = async () => {
      setLoading(true)

      const [socialResult, sectionResult] = await Promise.all([
        supabase
          .from('social_links')
          .select('id, platform, url, display_order, is_visible')
          .order('display_order', { ascending: true }),

        supabase
          .from('sections')
          .select('id, section_key, title, is_visible, display_order')
          .order('display_order', { ascending: true }),
      ])

      if (!active) return

      if (socialResult.error) {
        setError(`Unable to load social links: ${socialResult.error.message}`)
      } else {
        setSocialLinks(socialResult.data ?? [])
      }

      if (sectionResult.error) {
        setError(`Unable to load sections: ${sectionResult.error.message}`)
      } else {
        let sectionRows = sectionResult.data ?? []

        // Create any missing default sections.
        const existingKeys = new Set(
          sectionRows.map(section => section.section_key),
        )

        const missingSections = initialPortfolio.sections
          .filter(section => !existingKeys.has(section.id))
          .map(section => ({
            section_key: section.id,
            title: section.title,
            is_visible: section.visible,
            display_order: section.displayOrder,
          }))

        if (missingSections.length > 0) {
          const { data: inserted, error: insertError } = await supabase
            .from('sections')
            .upsert(missingSections, { onConflict: 'section_key' })
            .select(
              'id, section_key, title, is_visible, display_order',
            )

          if (!active) return

          if (insertError) {
            setError(
              `Unable to initialize missing sections: ${insertError.message}`,
            )
          } else {
            sectionRows = [...sectionRows, ...(inserted ?? [])]
          }
        }

        setSections(sectionRows)
      }

      if (active) setLoading(false)
    }

    void loadSettings()

    return () => {
      active = false
    }
  }, [])

  // Add a new social link.
  const addSocialLink = async () => {
    setError('')
    setMessage('')

    if (!newPlatform.trim() || !newUrl.trim()) {
      setError('Please enter both a platform and a URL.')
      return
    }

    try {
      setSaving('new-social')

      const { data, error: insertError } = await supabase
        .from('social_links')
        .insert({
          platform: newPlatform.trim(),
          url: newUrl.trim(),
          display_order: socialLinks.length + 1,
          is_visible: true,
        })
        .select(
          'id, platform, url, display_order, is_visible',
        )
        .single()

      if (insertError) throw insertError

      setSocialLinks(current => [...current, data])
      setNewPlatform('')
      setNewUrl('')
      setMessage('Social link added successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to add social link.',
      )
    } finally {
      setSaving(null)
    }
  }

  // Update social link fields locally.
  const updateSocialField = (
    id: string,
    field: keyof SocialLinkRow,
    value: string | number | boolean,
  ) => {
    setSocialLinks(current =>
      current.map(link =>
        link.id === id ? { ...link, [field]: value } : link,
      ),
    )
  }

  // Save social link changes.
  const saveSocialLink = async (link: SocialLinkRow) => {
    setError('')
    setMessage('')

    try {
      setSaving(link.id)

      const { error: updateError } = await supabase
        .from('social_links')
        .update({
          platform: link.platform,
          url: link.url,
          display_order: link.display_order,
          is_visible: link.is_visible,
        })
        .eq('id', link.id)

      if (updateError) throw updateError

      setMessage(`${link.platform} updated successfully.`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update social link.',
      )
    } finally {
      setSaving(null)
    }
  }

  // Delete a social link.
  const deleteSocialLink = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this social link?')) {
      return
    }

    setError('')
    setMessage('')

    try {
      setSaving(id)

      const { error: deleteError } = await supabase
        .from('social_links')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      setSocialLinks(current =>
        current.filter(link => link.id !== id),
      )

      setMessage('Social link deleted successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete social link.',
      )
    } finally {
      setSaving(null)
    }
  }

  // Immediately update section visibility in Supabase.
  const toggleSectionVisibility = async (section: SectionRow) => {
    setError('')
    setMessage('')

    const newVisibility = !section.is_visible

    try {
      setSaving(section.id)

      const { error: updateError } = await supabase
        .from('sections')
        .update({
          is_visible: newVisibility,
        })
        .eq('id', section.id)

      if (updateError) throw updateError

      setSections(current =>
        current.map(item =>
          item.id === section.id
            ? { ...item, is_visible: newVisibility }
            : item,
        ),
      )

      setMessage(
        `${section.title} section is now ${
          newVisibility ? 'visible' : 'hidden'
        }.`,
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update section visibility.',
      )
    } finally {
      setSaving(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[#d5a85c]">
        <Loader2 className="animate-spin" size={28} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6 text-[#e8eaf0]">
      {/* Page Header */}
      <div>
        <div className="mb-2 flex items-center gap-3">
          <Settings className="text-[#d5a85c]" size={26} />
          <h1 className="text-2xl font-semibold">Site Settings</h1>
        </div>

        <p className="text-sm text-gray-400">
          Manage your public navigation, sections and social media links.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Success Message */}
      {message && (
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          {message}
        </div>
      )}

      {/* Social Links */}
      <section className={cardClass}>
        <div className="mb-5 flex items-center gap-3">
          <LinkIcon className="text-[#d5a85c]" size={21} />

          <div>
            <h2 className="text-lg font-semibold">Social Media Links</h2>
            <p className="text-xs text-gray-400">
              Add and manage your social media profiles.
            </p>
          </div>
        </div>

        {/* Add Social Link */}
        <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <input
            className={inputClass}
            placeholder="Platform (e.g. LinkedIn)"
            value={newPlatform}
            onChange={event => setNewPlatform(event.target.value)}
          />

          <input
            className={inputClass}
            placeholder="https://..."
            value={newUrl}
            onChange={event => setNewUrl(event.target.value)}
          />

          <button
            onClick={addSocialLink}
            disabled={saving === 'new-social'}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#d5a85c] px-5 py-3 text-sm font-semibold text-[#101116] transition hover:bg-[#e5bd7b] disabled:opacity-50"
          >
            {saving === 'new-social' ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Plus size={17} />
            )}
            Add
          </button>
        </div>

        {/* Existing Social Links */}
        <div className="space-y-4">
          {socialLinks.length === 0 && (
            <p className="rounded-lg bg-white/5 p-4 text-sm text-gray-400">
              No social links added yet.
            </p>
          )}

          {socialLinks.map(link => (
            <div
              key={link.id}
              className="grid gap-3 rounded-lg border border-white/10 bg-[#101116] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className={inputClass}
                  value={link.platform}
                  onChange={event =>
                    updateSocialField(
                      link.id,
                      'platform',
                      event.target.value,
                    )
                  }
                  placeholder="Platform"
                />

                <input
                  className={inputClass}
                  value={link.url}
                  onChange={event =>
                    updateSocialField(
                      link.id,
                      'url',
                      event.target.value,
                    )
                  }
                  placeholder="URL"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-gray-300">
                    <input
                      type="checkbox"
                      checked={link.is_visible}
                      onChange={event =>
                        updateSocialField(
                          link.id,
                          'is_visible',
                          event.target.checked,
                        )
                      }
                      className="accent-[#d5a85c]"
                    />
                    Visible
                  </label>

                  <label className="flex items-center gap-2 text-sm text-gray-400">
                    Order
                    <input
                      type="number"
                      min="1"
                      value={link.display_order}
                      onChange={event =>
                        updateSocialField(
                          link.id,
                          'display_order',
                          Number(event.target.value),
                        )
                      }
                      className="w-16 rounded border border-white/10 bg-[#191a20] px-2 py-1 text-white"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => saveSocialLink(link)}
                    disabled={saving === link.id}
                    className="flex items-center gap-2 rounded-lg bg-[#d5a85c] px-3 py-2 text-xs font-semibold text-[#101116] hover:bg-[#e5bd7b] disabled:opacity-50"
                  >
                    {saving === link.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save
                  </button>

                  <button
                    onClick={() => deleteSocialLink(link.id)}
                    disabled={saving === link.id}
                    className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                    aria-label={`Delete ${link.platform}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Public Website Sections */}
      <section className={cardClass}>
        <div className="mb-5">
          <div className="mb-1 flex items-center gap-3">
            <GripVertical className="text-[#d5a85c]" size={21} />

            <h2 className="text-lg font-semibold">
              Public Website Sections
            </h2>
          </div>

          <p className="text-xs text-gray-400">
            Control which sections are displayed on your public website.
            Changes are saved automatically.
          </p>
        </div>

        <div className="space-y-4">
          {[...sections]
            .sort((a, b) => a.display_order - b.display_order)
            .map(section => (
              <div
                key={section.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#101116] p-4"
              >
                <div>
                  <p className="font-medium">{section.title}</p>

                  <p className="text-xs text-gray-500">
                    Section key: {section.section_key}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(section)}
                  disabled={saving === section.id}
                  className={`flex min-w-[110px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    section.is_visible
                      ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {saving === section.id ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : section.is_visible ? (
                    <Eye size={15} />
                  ) : (
                    <EyeOff size={15} />
                  )}

                  {section.is_visible ? 'Visible' : 'Hidden'}
                </button>
              </div>
            ))}
        </div>

        <p className="mt-5 text-xs leading-relaxed text-gray-500">
          Section identifiers are fixed because each identifier connects to
          a specific component on your public website. You can control
          visibility, but cannot rename or delete the underlying identifiers.
        </p>
      </section>
    </div>
  )
}