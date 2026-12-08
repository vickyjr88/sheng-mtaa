import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { profileErrorMessages, updateProfile } from '../api/users'
import { FormErrors, TextField } from '../components/FormField'
import { Spinner } from '../components/Spinner'
import { useAuth } from '../contexts/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import type { AppUser } from '../types/api'

function ProfileForm({ user }: { user: AppUser }) {
  const { replaceUser } = useAuth()
  const queryClient = useQueryClient()
  const [firstName, setFirstName] = useState(user.first_name ?? '')
  const [lastName, setLastName] = useState(user.last_name ?? '')
  const [username, setUsername] = useState(user.username ?? '')
  const [phone, setPhone] = useState(user.phone_number ?? '')
  const [saved, setSaved] = useState(false)

  const mutation = useMutation({
    mutationFn: () =>
      updateProfile(user.id, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        phone_number: phone.trim(),
      }),
    onSuccess: (updated) => {
      replaceUser({ ...user, ...updated })
      void queryClient.invalidateQueries({ queryKey: ['profile'] })
      setSaved(true)
    },
  })

  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value)
    setSaved(false)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        mutation.mutate()
      }}
      className="mt-5 space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name" value={firstName} onChange={edit(setFirstName)} maxLength={50} autoComplete="given-name" />
        <TextField label="Last name" value={lastName} onChange={edit(setLastName)} maxLength={50} autoComplete="family-name" />
      </div>
      <TextField
        label="Username"
        value={username}
        onChange={edit(setUsername)}
        maxLength={20}
        pattern="[A-Za-z0-9_]{3,20}"
        autoComplete="username"
        hint="Shown as your @handle. 3–20 letters, numbers or _."
      />
      <TextField
        label="Phone (private)"
        type="tel"
        value={phone}
        onChange={edit(setPhone)}
        maxLength={20}
        autoComplete="tel"
        hint="Never shown on your profile."
      />
      <div>
        <p className="block text-sm font-semibold text-ink">Email</p>
        <p className="mt-1 text-sm text-ink-soft">{user.email}</p>
      </div>
      {mutation.isError && <FormErrors messages={profileErrorMessages(mutation.error)} />}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-full bg-brand-cta px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:opacity-50"
        >
          {mutation.isPending ? 'Saving…' : 'Save profile'}
        </button>
        {saved && (
          <span role="status" className="text-sm font-semibold text-brand-600">
            Saved
          </span>
        )}
      </div>
    </form>
  )
}

export function ProfilePage() {
  usePageTitle('Your profile')
  const { user, loading } = useAuth()

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/sign-in" replace />

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-xl font-black text-ink">Edit your profile</h1>
        <div className="flex gap-2 text-sm">
          <Link
            to={`/users/${user.slug}`}
            className="rounded-full border border-line px-4 py-1.5 font-semibold text-ink-soft hover:border-brand-500 hover:text-brand-600"
          >
            View public profile
          </Link>
          <Link to="/submit" className="rounded-full bg-brand-cta px-4 py-1.5 font-bold text-white hover:bg-brand-cta-hover">
            Add a post
          </Link>
        </div>
      </div>
      <ProfileForm key={user.id} user={user} />
    </div>
  )
}
