import { useState } from 'react'
import { KeyRound, Mail, ShieldCheck, LogOut, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

export default function AccountSettings() {
  const { user, signOut } = useAuth()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [newEmail, setNewEmail] = useState('')
  const [emailPassword, setEmailPassword] = useState('')

  const [passwordLoading, setPasswordLoading] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [securityLoading, setSecurityLoading] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)

  const [passwordMessage, setPasswordMessage] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [securityMessage, setSecurityMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const clearMessages = () => {
    setPasswordMessage('')
    setEmailMessage('')
    setSecurityMessage('')
    setErrorMessage('')
  }

  const handlePasswordChange = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    clearMessages()

    if (!user?.email) {
      setErrorMessage('Your account email could not be found.')
      return
    }

    if (newPassword.length < 8) {
      setErrorMessage('Your new password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('The new passwords do not match.')
      return
    }

    if (currentPassword === newPassword) {
      setErrorMessage('Your new password must be different from the current password.')
      return
    }

    setPasswordLoading(true)

    try {
      // Verify the current password before allowing the change.
      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        })

      if (verifyError) {
        throw new Error('Your current password is incorrect.')
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateError) {
        throw updateError
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Your password has been changed successfully.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to change your password.',
      )
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleEmailChange = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    clearMessages()

    if (!user?.email) {
      setErrorMessage('Your account email could not be found.')
      return
    }

    const normalizedEmail = newEmail.trim().toLowerCase()

    if (!normalizedEmail || normalizedEmail === user.email.toLowerCase()) {
      setErrorMessage('Please enter a different email address.')
      return
    }

    setEmailLoading(true)

    try {
      // Verify the current password before requesting an email change.
      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: emailPassword,
        })

      if (verifyError) {
        throw new Error('Your current password is incorrect.')
      }

      const { error } = await supabase.auth.updateUser({
        email: normalizedEmail,
      })

      if (error) {
        throw error
      }

      setNewEmail('')
      setEmailPassword('')
      setEmailMessage(
        'Email change requested. Check your email inboxes and follow the Supabase confirmation instructions to complete the change.',
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to request an email change.',
      )
    } finally {
      setEmailLoading(false)
    }
  }

  const handleSignOutOtherSessions = async () => {
    clearMessages()

    const confirmed = window.confirm(
      'Sign out all other active sessions? This device will remain signed in.',
    )

    if (!confirmed) return

    setSecurityLoading(true)

    try {
      const { error } = await supabase.auth.signOut({
        scope: 'others',
      })

      if (error) {
        throw error
      }

      setSecurityMessage(
        'A request to sign out other sessions was completed successfully.',
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to sign out other sessions.',
      )
    } finally {
      setSecurityLoading(false)
    }
  }

  const handleSignOut = async () => {
    clearMessages()
    setLogoutLoading(true)

    try {
      await signOut()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to sign out.',
      )
      setLogoutLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#101116] px-6 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[#d5a85c]">
            ADMINISTRATION
          </p>
          <h1 className="text-3xl font-bold">Account Settings</h1>
          <p className="mt-2 text-sm text-gray-400">
            Manage your administrator account and security preferences.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {/* Account information */}
        <section className="mb-6 rounded-xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Mail className="text-[#d5a85c]" size={22} />
            <h2 className="text-lg font-semibold">Account Information</h2>
          </div>

          <label className="mb-2 block text-sm text-gray-400">
            Current login email
          </label>
          <div className="rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm text-gray-200">
            {user?.email ?? 'Email unavailable'}
          </div>

          <p className="mt-3 text-xs text-gray-500">
            This is your administrator login email, not the public contact
            email shown on your portfolio.
          </p>
        </section>

        {/* Change password */}
        <section className="mb-6 rounded-xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-5 flex items-center gap-3">
            <KeyRound className="text-[#d5a85c]" size={22} />
            <h2 className="text-lg font-semibold">Change Password</h2>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Current password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm outline-none focus:border-[#d5a85c]"
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                New password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm outline-none focus:border-[#d5a85c]"
                placeholder="At least 8 characters"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Confirm new password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm outline-none focus:border-[#d5a85c]"
                placeholder="Enter the new password again"
              />
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="flex items-center gap-2 rounded-lg bg-[#d5a85c] px-5 py-3 text-sm font-semibold text-[#101116] transition hover:bg-[#c4974d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordLoading && <Loader2 size={16} className="animate-spin" />}
              Update Password
            </button>

            {passwordMessage && (
              <p role="status" className="text-sm text-green-400">
                {passwordMessage}
              </p>
            )}
          </form>
        </section>

        {/* Change email */}
        <section className="mb-6 rounded-xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Mail className="text-[#d5a85c]" size={22} />
            <h2 className="text-lg font-semibold">Change Login Email</h2>
          </div>

          <form onSubmit={handleEmailChange} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                New email address
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                value={newEmail}
                onChange={event => setNewEmail(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm outline-none focus:border-[#d5a85c]"
                placeholder="Enter new email address"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Current password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={emailPassword}
                onChange={event => setEmailPassword(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-sm outline-none focus:border-[#d5a85c]"
                placeholder="Verify your identity"
              />
            </div>

            <button
              type="submit"
              disabled={emailLoading}
              className="flex items-center gap-2 rounded-lg border border-[#d5a85c]/50 px-5 py-3 text-sm font-semibold text-[#d5a85c] transition hover:bg-[#d5a85c]/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {emailLoading && <Loader2 size={16} className="animate-spin" />}
              Request Email Change
            </button>

            {emailMessage && (
              <p role="status" className="text-sm text-green-400">
                {emailMessage}
              </p>
            )}
          </form>

          <p className="mt-4 text-xs text-gray-500">
            Supabase may require confirmation from your current and new email
            addresses before applying the change. Configure this in your
            Supabase Authentication settings.
          </p>
        </section>

        {/* Session security */}
        <section className="mb-6 rounded-xl border border-white/10 bg-[#15161d] p-6">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="text-[#d5a85c]" size={22} />
            <h2 className="text-lg font-semibold">Session Security</h2>
          </div>

          <p className="mb-5 text-sm leading-6 text-gray-400">
            Sign out other active sessions if you have used your administrator
            account on another device or suspect someone else may have access.
          </p>

          <button
            type="button"
            onClick={handleSignOutOtherSessions}
            disabled={securityLoading}
            className="flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/5 disabled:opacity-60"
          >
            {securityLoading && <Loader2 size={16} className="animate-spin" />}
            Sign Out Other Sessions
          </button>

          {securityMessage && (
            <p role="status" className="mt-4 text-sm text-green-400">
              {securityMessage}
            </p>
          )}
        </section>

        {/* Current session */}
        <section className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
          <div className="mb-3 flex items-center gap-3">
            <LogOut className="text-red-400" size={22} />
            <h2 className="text-lg font-semibold">Sign Out</h2>
          </div>

          <p className="mb-5 text-sm text-gray-400">
            Sign out of your administrator account on this device.
          </p>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={logoutLoading}
            className="flex items-center gap-2 rounded-lg bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60"
          >
            {logoutLoading && <Loader2 size={16} className="animate-spin" />}
            Logout
          </button>
        </section>
      </div>
    </div>
  )
}