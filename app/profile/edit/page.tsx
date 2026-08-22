'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { updateOwnProfile } from '../actions'
import { uploadAvatar } from '../avatar-actions'

export default function EditProfilePage() {
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    const formData = new FormData()
    formData.set('phone', phone)
    formData.set('address', address)

    const res = await updateOwnProfile(formData)
    setLoading(false)

    if (res.error) {
      setError(res.error)
      return
    }

    setMessage('Profile updated')
    router.refresh()
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    const formData = new FormData()
    formData.set('file', file)

    const res = await uploadAvatar(formData)
    if (res.error) {
      setError(res.error)
      return
    }

    setMessage('Profile picture updated')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-xl font-semibold mb-6">Edit Profile</h1>

        <label className="block text-sm mb-1">Profile Picture</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="w-full text-sm mb-4"
        />

        <form onSubmit={handleSubmit}>
          <label className="block text-sm mb-1">Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
          />

          <label className="block text-sm mb-1">Address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
            rows={3}
          />

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          {message && <p className="text-green-600 text-sm mb-4">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white rounded py-2 font-medium disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}