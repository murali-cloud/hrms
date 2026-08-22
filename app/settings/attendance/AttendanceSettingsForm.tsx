'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Settings = {
    id: number
    office_start_time: string
    office_end_time: string
    timezone: string
}

type Props = {
    settings: Settings | null
}

export default function AttendanceSettingsForm({
    settings,
}: Props) {

    const supabase = createClient()

    const [officeStartTime, setOfficeStartTime] =
        useState(
            settings?.office_start_time?.slice(0, 5) || '09:00'
        )

    const [officeEndTime, setOfficeEndTime] =
        useState(
            settings?.office_end_time?.slice(0, 5) || '18:00'
        )

    const [timezone, setTimezone] =
        useState(
            settings?.timezone || 'Asia/Kolkata'
        )

    const [loading, setLoading] =
        useState(false)

    const [message, setMessage] =
        useState('')

    const [error, setError] =
        useState('')


    async function handleSubmit(
        e: React.FormEvent<HTMLFormElement>
    ) {

        e.preventDefault()

        setLoading(true)
        setMessage('')
        setError('')


        // Validate office time
        if (officeStartTime >= officeEndTime) {

            setError(
                'Office end time must be later than office start time.'
            )

            setLoading(false)

            return
        }


        if (!settings) {

            setError(
                'Office settings record was not found.'
            )

            setLoading(false)

            return
        }


        const { error } = await supabase
            .from('office_settings')
            .update({
                office_start_time:
                    `${officeStartTime}:00`,

                office_end_time:
                    `${officeEndTime}:00`,

                timezone,

                updated_at:
                    new Date().toISOString(),
            })
            .eq('id', settings.id)


        if (error) {

            console.error(error)

            setError(
                'Failed to update attendance settings.'
            )

            setLoading(false)

            return
        }


        setMessage(
            'Attendance settings updated successfully.'
        )

        setLoading(false)
    }


    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white border rounded-xl shadow-sm p-6"
        >

            {/* Office Start Time */}

            <div className="mb-6">

                <label
                    htmlFor="officeStartTime"
                    className="block text-sm font-medium text-gray-700 mb-2"
                >
                    Office Start Time
                </label>

                <input
                    id="officeStartTime"
                    type="time"
                    value={officeStartTime}
                    onChange={(e) =>
                        setOfficeStartTime(e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                    required
                />

                <p className="text-xs text-gray-500 mt-2">
                    Employees are expected to check in around this time.
                </p>

            </div>


            {/* Office End Time */}

            <div className="mb-6">

                <label
                    htmlFor="officeEndTime"
                    className="block text-sm font-medium text-gray-700 mb-2"
                >
                    Office End Time
                </label>

                <input
                    id="officeEndTime"
                    type="time"
                    value={officeEndTime}
                    onChange={(e) =>
                        setOfficeEndTime(e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                    required
                />

                <p className="text-xs text-gray-500 mt-2">
                    Employees checking out after this time will receive extra hours.
                </p>

            </div>


            {/* Timezone */}

            <div className="mb-6">

                <label
                    htmlFor="timezone"
                    className="block text-sm font-medium text-gray-700 mb-2"
                >
                    Timezone
                </label>

                <select
                    id="timezone"
                    value={timezone}
                    onChange={(e) =>
                        setTimezone(e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                >

                    <option value="Asia/Kolkata">
                        Asia/Kolkata (IST)
                    </option>

                    <option value="Asia/Dubai">
                        Asia/Dubai
                    </option>

                    <option value="Asia/Singapore">
                        Asia/Singapore
                    </option>

                    <option value="UTC">
                        UTC
                    </option>

                </select>

            </div>


            {/* Success message */}

            {message && (
                <div className="mb-5 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
                    {message}
                </div>
            )}


            {/* Error message */}

            {error && (
                <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}


            {/* Save button */}

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-medium py-3 rounded-lg transition"
            >
                {loading
                    ? 'Saving...'
                    : 'Save Attendance Settings'}
            </button>

        </form>
    )
}