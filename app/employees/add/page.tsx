'use client'

import { useState } from 'react'
import { addEmployee } from '../actions'

export default function AddEmployeePage() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'employee' | 'hr'>('employee')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ loginId: string; tempPassword: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    const formData = new FormData()
    formData.set('firstName', firstName)
    formData.set('lastName', lastName)
    formData.set('email', email)
    formData.set('role', role)

    const res = await addEmployee(formData)
    setLoading(false)

    if (res.error) {
      setError(res.error)
      return
    }

    setResult({ loginId: res.loginId!, tempPassword: res.tempPassword! })
    // Clear the form for the next entry
    setFirstName('')
    setLastName('')
    setEmail('')
    setRole('employee')
  }

  return (
    <div className="flex min-h-[calc(100vh-2rem)] items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-xl font-semibold mb-6 text-center">Add Employee</h1>

        <form onSubmit={handleSubmit}>
          <label className="block text-sm mb-1">First Name</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
            required
          />

          <label className="block text-sm mb-1">Last Name</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
            required
          />

          <label className="block text-sm mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
            required
          />

          <label className="block text-sm mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as 'employee' | 'hr')}
            className="w-full border rounded px-3 py-2 mb-4"
          >
            <option value="employee">Employee</option>
            <option value="hr">HR Officer</option>
          </select>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white rounded py-2 font-medium disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Add Employee'}
          </button>
        </form>

        {result && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-medium text-green-800 mb-2">
              Employee created successfully. Share these credentials:
            </p>
            <p className="text-sm">
              <span className="font-semibold">Login ID:</span> {result.loginId}
            </p>
            <p className="text-sm">
              <span className="font-semibold">Temp Password:</span> {result.tempPassword}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}