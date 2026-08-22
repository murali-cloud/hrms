'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateEmployeeByAdmin } from './actions'

export default function EditEmployeeForm({ employee }: { employee: any }) {
  const [form, setForm] = useState({
    full_name: employee.full_name || '',
    phone: employee.phone || '',
    address: employee.address || '',
    date_of_birth: employee.date_of_birth || '',
    department: employee.department || '',
    designation: employee.designation || '',
    date_of_joining: employee.date_of_joining || '',
    role: employee.role || 'employee',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const router = useRouter()

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    const formData = new FormData()
    Object.entries(form).forEach(([k, v]) => formData.set(k, v as string))

    const res = await updateEmployeeByAdmin(employee.id, formData)
    setLoading(false)

    if (res.error) {
      setError(res.error)
      return
    }

    setMessage('Employee updated')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-xl font-semibold mb-1">Edit Employee</h1>
        <p className="text-sm text-gray-500 mb-6">{employee.login_id}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full Name" value={form.full_name} onChange={(v) => update('full_name', v)} />
          <Field label="Phone" value={form.phone} onChange={(v) => update('phone', v)} />
          <Field label="Address" value={form.address} onChange={(v) => update('address', v)} />
          <Field label="Date of Birth" type="date" value={form.date_of_birth} onChange={(v) => update('date_of_birth', v)} />
          <Field label="Department" value={form.department} onChange={(v) => update('department', v)} />
          <Field label="Designation" value={form.designation} onChange={(v) => update('designation', v)} />
          <Field label="Date of Joining" type="date" value={form.date_of_joining} onChange={(v) => update('date_of_joining', v)} />

          <div>
            <label className="block text-sm mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => update('role', e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="employee">Employee</option>
              <option value="hr">HR Officer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          {message && <p className="text-green-600 text-sm">{message}</p>}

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

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
}) {
  return (
    <div>
      <label className="block text-sm mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded px-3 py-2"
      />
    </div>
  )
}