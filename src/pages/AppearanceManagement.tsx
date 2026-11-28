import { useEffect, useState, type FormEvent } from 'react'
import AdminLayout from '../components/admin/AdminLayout'
import { supabase } from '../lib/supabase'

interface AppearanceSettings {
  id?: string
  primary_color: string
  background_color: string
  text_color: string
  accent_color: string
  font_family: string
  hero_layout: string
  container_width: string
}

const defaultSettings: AppearanceSettings = {
  primary_color: '#101116',
  background_color: '#101116',
  text_color: '#e8eaf0',
  accent_color: '#d5a85c',
  font_family: 'Inter',
  hero_layout: 'split',
  container_width: '1200px',
}

const colorFields = [
  {
    key: 'primary_color',
    label: 'Primary Color',
    description: 'Main theme color',
  },
  {
    key: 'background_color',
    label: 'Background Color',
    description: 'Main page background',
  },
  {
    key: 'text_color',
    label: 'Text Color',
    description: 'Main text color',
  },
  {
    key: 'accent_color',
    label: 'Accent Color',
    description: 'Buttons, highlights and decorative elements',
  },
] as const

export default function AppearanceManagement() {
  const [settings, setSettings] =
    useState<AppearanceSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadSettings = async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select(
          'id, primary_color, background_color, text_color, accent_color, font_family, hero_layout, container_width',
        )
        .limit(1)
        .maybeSingle()

      if (error) throw error

      if (isMounted && data) {
        setSettings({
          id: data.id,
          primary_color: data.primary_color ?? defaultSettings.primary_color,
          background_color: data.background_color ?? defaultSettings.background_color,
          text_color: data.text_color ?? defaultSettings.text_color,
          accent_color: data.accent_color ?? defaultSettings.accent_color,
          font_family: data.font_family ?? defaultSettings.font_family,
          hero_layout: data.hero_layout ?? defaultSettings.hero_layout,
          container_width: data.container_width ?? defaultSettings.container_width,
        })
      }
    }

    loadSettings()
      .catch(error => {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load appearance settings.',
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

  const updateSetting = <K extends keyof AppearanceSettings>(
    key: K,
    value: AppearanceSettings[K],
  ) => {
    setSettings(current => ({
      ...current,
      [key]: value,
    }))
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')
    setErrorMessage('')

    try {
      const settingsData = {
        primary_color: settings.primary_color,
        background_color: settings.background_color,
        text_color: settings.text_color,
        accent_color: settings.accent_color,
        font_family: settings.font_family,
        hero_layout: settings.hero_layout,
        container_width: settings.container_width,
        updated_at: new Date().toISOString(),
      }

      const { data, error } = settings.id
        ? await supabase
            .from('site_settings')
            .update(settingsData)
            .eq('id', settings.id)
            .select('id')
            .single()
        : await supabase
            .from('site_settings')
            .insert(settingsData)
            .select('id')
            .single()

      if (error) throw error

      setSettings(current => ({
        ...current,
        id: data.id,
      }))

      setMessage('Appearance settings saved successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save appearance settings.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setSettings(current => ({
      ...defaultSettings,
      id: current.id,
    }))
    setMessage('')
    setErrorMessage('')
  }

  if (loading) {
    return (
      <AdminLayout>
        <p className="text-gray-400">Loading appearance settings...</p>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Appearance Management
          </h1>
          <p className="mt-2 text-gray-400">
            Customize the colors, typography and layout of the portfolio.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-8">
          {/* Color settings */}
          <section className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
            <h2 className="text-xl font-semibold text-white">
              Theme Colors
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Choose the colors used throughout the portfolio.
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {colorFields.map(field => (
                <div key={field.key}>
                  <label
                    htmlFor={field.key}
                    className="mb-2 block text-sm font-medium text-gray-200"
                  >
                    {field.label}
                  </label>

                  <div className="flex items-center gap-3">
                    <input
                      id={field.key}
                      type="color"
                      value={settings[field.key]}
                      onChange={event =>
                        updateSetting(field.key, event.target.value)
                      }
                      className="h-12 w-16 cursor-pointer rounded-lg border border-white/10 bg-transparent"
                    />

                    <input
                      type="text"
                      value={settings[field.key]}
                      onChange={event =>
                        updateSetting(field.key, event.target.value)
                      }
                      pattern="^#[0-9A-Fa-f]{6}$"
                      maxLength={7}
                      required
                      className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    {field.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Typography */}
          <section className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
            <h2 className="text-xl font-semibold text-white">
              Typography
            </h2>

            <label
              htmlFor="font-family"
              className="mb-2 mt-6 block text-sm text-gray-300"
            >
              Font Family
            </label>

            <select
              id="font-family"
              value={settings.font_family}
              onChange={event =>
                updateSetting('font_family', event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
            >
              <option value="Inter">Inter</option>
              <option value="Roboto">Roboto</option>
              <option value="Poppins">Poppins</option>
              <option value="Open Sans">Open Sans</option>
              <option value="Montserrat">Montserrat</option>
              <option value="Lato">Lato</option>
            </select>

            <div
              className="mt-5 rounded-xl border border-white/10 p-5"
              style={{ fontFamily: settings.font_family }}
            >
              <p className="text-lg font-bold text-white">
                Typography Preview
              </p>
              <p className="mt-2 text-sm text-gray-400">
                This is an example of how your selected font will look.
              </p>
            </div>
          </section>

          {/* Hero layout */}
          <section className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
            <h2 className="text-xl font-semibold text-white">
              Hero Layout
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Choose the arrangement of the introductory section.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                {
                  value: 'split',
                  title: 'Split Layout',
                  description: 'Text and profile image side by side.',
                },
                {
                  value: 'centered',
                  title: 'Centered Layout',
                  description: 'Text and profile image centered.',
                },
              ].map(option => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateSetting('hero_layout', option.value)
                  }
                  className={`rounded-xl border p-5 text-left transition ${
                    settings.hero_layout === option.value
                      ? 'border-[#d5a85c] bg-[#d5a85c]/10'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="block font-semibold text-white">
                    {option.title}
                  </span>
                  <span className="mt-2 block text-sm text-gray-400">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Container width */}
          <section className="rounded-2xl border border-white/10 bg-[#15161d] p-6">
            <h2 className="text-xl font-semibold text-white">
              Content Width
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Control the maximum width of the main portfolio content.
            </p>

            <select
              value={settings.container_width}
              onChange={event =>
                updateSetting('container_width', event.target.value)
              }
              className="mt-5 w-full rounded-lg border border-white/10 bg-[#101116] p-3 text-white outline-none focus:border-[#d5a85c]"
            >
              <option value="1000px">Compact - 1000px</option>
              <option value="1200px">Standard - 1200px</option>
              <option value="1400px">Wide - 1400px</option>
              <option value="1600px">Extra Wide - 1600px</option>
            </select>
          </section>

          {/* Preview */}
          <section
            className="overflow-hidden rounded-2xl border border-white/10 p-6"
            style={{
              backgroundColor: settings.background_color,
              color: settings.text_color,
              fontFamily: settings.font_family,
            }}
          >
            <p
              className="text-sm uppercase tracking-widest"
              style={{ color: settings.accent_color }}
            >
              Live Preview
            </p>

            <h2 className="mt-4 text-2xl font-bold">
              Portfolio Preview
            </h2>

            <p className="mt-3 text-sm opacity-75">
              This preview demonstrates your selected theme colors and font.
            </p>

            <div
              className="mt-5 inline-block rounded-lg px-5 py-3 text-sm font-semibold"
              style={{
                backgroundColor: settings.accent_color,
                color: settings.primary_color,
              }}
            >
              Sample Button
            </div>
          </section>

          {message && (
            <p className="text-sm text-green-400">{message}</p>
          )}

          {errorMessage && (
            <p className="text-sm text-red-400">{errorMessage}</p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#d5a85c] px-6 py-3 font-semibold text-[#101116] transition hover:bg-[#e5b96e] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Appearance'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-white/10 px-6 py-3 text-gray-300 transition hover:border-[#d5a85c] hover:text-[#d5a85c]"
            >
              Reset to Defaults
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}