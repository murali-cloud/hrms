'use client'

import { useState } from 'react'
import { createTimeOffRequest } from '../actions'

type TimeOffType = {
  id: string
  name: string
  code: string
}

type Props = {
  timeOffTypes: TimeOffType[]
}

export default function TimeOffRequestModal({
  timeOffTypes,
}: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedType, setSelectedType] = useState('')

  async function handleSubmit(
    formData: FormData
  ) {
    setLoading(true)
    setError('')
    setSuccess('')

    const result =
      await createTimeOffRequest(formData)

    setLoading(false)

    if (result?.error) {
      setError(result.error)
      return
    }

    setSuccess(
      'Time off request submitted successfully.'
    )

    setStartDate('')
    setEndDate('')
    setSelectedType('')

    setTimeout(() => {
      setOpen(false)
      setSuccess('')
    }, 1200)
  }

  const calculateDays = () => {
    if (!startDate || !endDate) {
      return 0
    }

    const start =
      new Date(`${startDate}T00:00:00`)

    const end =
      new Date(`${endDate}T00:00:00`)

    const difference =
      end.getTime() - start.getTime()

    return (
      Math.floor(
        difference / (1000 * 60 * 60 * 24)
      ) + 1
    )
  }

  return (
    <>
      {/* New button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        + New
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-semibold">
                Time Off Request
              </h2>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xl text-gray-500 hover:text-black"
              >
                ×
              </button>
            </div>

            <form
              action={handleSubmit}
              className="space-y-5 p-6"
            >

              {/* Leave type */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Time Off Type
                </label>

                <select
                  name="timeOffTypeId"
                  value={selectedType}
                  onChange={(e) =>
                    setSelectedType(e.target.value)
                  }
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="">
                    Select time off type
                  </option>

                  {timeOffTypes.map((type) => (
                    <option
                      key={type.id}
                      value={type.id}
                    >
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start date */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Start Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={startDate}
                  onChange={(e) =>
                    setStartDate(e.target.value)
                  }
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* End date */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  End Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  min={startDate || undefined}
                  value={endDate}
                  onChange={(e) =>
                    setEndDate(e.target.value)
                  }
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Days */}
              {startDate && endDate && (
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">
                    Requested Days
                  </p>

                  <p className="text-xl font-semibold">
                    {calculateDays()} day
                    {calculateDays() !== 1
                      ? 's'
                      : ''}
                  </p>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Reason
                </label>

                <textarea
                  name="reason"
                  rows={3}
                  placeholder="Enter reason for leave..."
                  className="w-full resize-none rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-600">
                  {success}
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {loading
                    ? 'Submitting...'
                    : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}