'use client'

import { useEffect, useState } from 'react'
import { checkIn, checkOut, getTodayAttendance } from '../attendance/actions'

export default function CheckInOutWidget() {
  const [loading, setLoading] = useState(false)
  const [checkedInAt, setCheckedInAt] = useState<string | null>(null)
  const [checkedOut, setCheckedOut] = useState(false)

  useEffect(() => {
    getTodayAttendance().then((data) => {
      if (data?.check_in) setCheckedInAt(data.check_in)
      if (data?.check_out) setCheckedOut(true)
    })
  }, [])

  async function handleCheckIn() {
    setLoading(true)
    const res = await checkIn()
    setLoading(false)
    if (!res.error) {
      setCheckedInAt(new Date().toISOString())
    }
  }

  async function handleCheckOut() {
    setLoading(true)
    const res = await checkOut()
    setLoading(false)
    if (!res.error) {
      setCheckedOut(true)
    }
  }

  if (!checkedInAt) {
    return (
      <button
        onClick={handleCheckIn}
        disabled={loading}
        className="border rounded px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Check In →
      </button>
    )
  }

  if (checkedInAt && !checkedOut) {
    return (
      <div className="text-right">
        <p className="text-xs text-gray-400 mb-1">
          Since {new Date(checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
        <button
          onClick={handleCheckOut}
          disabled={loading}
          className="border rounded px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Check Out →
        </button>
      </div>
    )
  }

  return (
    <p className="text-sm text-gray-400">Checked out for today</p>
  )
}