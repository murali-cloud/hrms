'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

import {
    calculateWorkedHours,
    calculateExtraHours,
    calculateAttendanceStatus,
} from '@/lib/utils/calculateHours'


type AttendanceRecord = {
    id: string
    employee_id: string
    date: string
    check_in: string | null
    check_out: string | null
    status: string | null
}


type Props = {
    employeeName: string
    attendance: AttendanceRecord[]
    officeStartTime: string
    officeEndTime: string
    timezone: string
}


export default function AttendanceClient({
    employeeName,
    attendance,
    officeStartTime,
    officeEndTime,
    timezone,
}: Props) {

    // -----------------------------------------
    // TODAY
    // -----------------------------------------

    const today = new Date().toLocaleDateString(
        'en-CA',
        {
            timeZone: timezone,
        }
    )


    // -----------------------------------------
    // DATE FILTER
    // DEFAULT = TODAY
    // -----------------------------------------

    const [selectedDate, setSelectedDate] =
        useState(today)


    // -----------------------------------------
    // FILTERED ATTENDANCE
    //
    // If "all" is selected,
    // show complete employee history.
    //
    // Otherwise show selected date.
    // -----------------------------------------

    const filteredAttendance = useMemo(() => {

        if (selectedDate === 'all') {
            return attendance
        }

        return attendance.filter(
            (record) =>
                record.date === selectedDate
        )

    }, [
        attendance,
        selectedDate,
    ])


    // -----------------------------------------
    // FORMAT DATE
    // -----------------------------------------

    function formatDate(date: string) {

        return new Date(
            `${date}T00:00:00`
        ).toLocaleDateString(
            'en-IN',
            {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }
        )
    }


    // -----------------------------------------
    // FORMAT TIME
    // -----------------------------------------

    function formatTime(
        timestamp: string | null
    ) {

        if (!timestamp) {
            return '—'
        }

        return new Date(timestamp)
            .toLocaleTimeString(
                'en-IN',
                {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                    timeZone: timezone,
                }
            )
    }


    return (
        <div className="min-h-screen bg-gray-50">

            {/* ================================= */}
            {/* HEADER */}
            {/* ================================= */}

            <header className="bg-white border-b">

                <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">

                    <div className="flex items-center gap-8">

                        <Link
                            href="/employees"
                            className="font-semibold text-gray-800"
                        >
                            Dayflow
                        </Link>


                        <nav className="flex items-center gap-5 text-sm">

                            <Link
                                href="/employees"
                                className="text-gray-500 hover:text-gray-800"
                            >
                                Employees
                            </Link>


                            <span className="font-medium text-purple-600">
                                Attendance
                            </span>


                            <Link
                                href="/timeoff"
                                className="text-gray-500 hover:text-gray-800"
                            >
                                Time Off
                            </Link>

                            <Link
                                href="/settings/attendance"
                                className="text-gray-500 hover:text-gray-800"
                            >
                                Attendance Settings
                            </Link>

                        </nav>

                    </div>


                    <div className="text-sm text-gray-600">
                        {employeeName}
                    </div>

                </div>

            </header>


            {/* ================================= */}
            {/* MAIN */}
            {/* ================================= */}

            <main className="max-w-6xl mx-auto px-6 py-8">


                {/* PAGE TITLE */}

                <div className="mb-6">

                    <h1 className="text-2xl font-semibold text-gray-900">
                        Attendance
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        View your attendance history and working hours.
                    </p>

                </div>


                {/* ================================= */}
                {/* DATE FILTER */}
                {/* ================================= */}

                <div className="bg-white rounded-lg shadow-sm border p-5 mb-6">

                    <div className="flex flex-col md:flex-row md:items-end gap-4">

                        {/* DATE */}

                        <div>

                            <label
                                htmlFor="attendance-date"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Filter Date
                            </label>


                            <input
                                id="attendance-date"
                                type="date"
                                value={
                                    selectedDate === 'all'
                                        ? today
                                        : selectedDate
                                }
                                onChange={(e) =>
                                    setSelectedDate(
                                        e.target.value
                                    )
                                }
                                className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500"
                            />

                        </div>


                        {/* TODAY BUTTON */}

                        <button
                            type="button"
                            onClick={() =>
                                setSelectedDate(today)
                            }
                            className="px-5 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
                        >
                            Today
                        </button>


                        {/* ALL HISTORY BUTTON */}

                        <button
                            type="button"
                            onClick={() =>
                                setSelectedDate('all')
                            }
                            className={`px-5 py-2.5 rounded-lg text-sm font-medium ${selectedDate === 'all'
                                    ? 'bg-gray-800 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All History
                        </button>


                        {/* OFFICE TIME */}

                        <div className="text-sm text-gray-500 md:ml-2">

                            Office Time:

                            <span className="font-medium text-gray-700 ml-1">
                                {officeStartTime.slice(0, 5)}
                                {' - '}
                                {officeEndTime.slice(0, 5)}
                            </span>

                        </div>

                    </div>

                </div>


                {/* ================================= */}
                {/* ATTENDANCE HISTORY */}
                {/* ================================= */}

                <div className="bg-white rounded-lg shadow-sm border p-6">

                    <div className="flex items-center justify-between mb-5">

                        <div>

                            <h2 className="text-lg font-medium text-gray-900">
                                Attendance History
                            </h2>


                            <p className="text-sm text-gray-500 mt-1">

                                {selectedDate === 'all'
                                    ? 'Showing all your attendance records'
                                    : `Showing attendance for ${formatDate(
                                        selectedDate
                                    )}`}

                            </p>

                        </div>

                    </div>


                    {/* ================================= */}
                    {/* TABLE */}
                    {/* ================================= */}

                    {filteredAttendance.length > 0 ? (

                        <div className="overflow-x-auto">

                            <table className="w-full text-sm">

                                <thead>

                                    <tr className="text-left text-gray-400 border-b">

                                        <th className="py-3 px-2 font-medium">
                                            Date
                                        </th>


                                        <th className="py-3 px-2 font-medium">
                                            Check In
                                        </th>


                                        <th className="py-3 px-2 font-medium">
                                            Check Out
                                        </th>


                                        <th className="py-3 px-2 font-medium">
                                            Worked Hours
                                        </th>


                                        <th className="py-3 px-2 font-medium">
                                            Extra Hours
                                        </th>


                                        <th className="py-3 px-2 font-medium">
                                            Status
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredAttendance.map(
                                        (record) => {

                                            // -----------------------------
                                            // WORKED HOURS
                                            // -----------------------------

                                            const worked =
                                                calculateWorkedHours(
                                                    record.check_in,
                                                    record.check_out
                                                )


                                            // -----------------------------
                                            // EXTRA HOURS
                                            // -----------------------------

                                            const extra =
                                                calculateExtraHours(
                                                    record.check_out,
                                                    officeEndTime
                                                )


                                            // -----------------------------
                                            // STATUS
                                            // -----------------------------

                                            const status =
                                                calculateAttendanceStatus(
                                                    record.check_out,
                                                    officeEndTime
                                                )


                                            return (

                                                <tr
                                                    key={record.id}
                                                    className="border-b border-gray-100 hover:bg-gray-50"
                                                >

                                                    {/* DATE */}

                                                    <td className="py-3 px-2 text-gray-700">

                                                        {formatDate(
                                                            record.date
                                                        )}

                                                    </td>


                                                    {/* CHECK IN */}

                                                    <td className="py-3 px-2 text-gray-700">

                                                        {formatTime(
                                                            record.check_in
                                                        )}

                                                    </td>


                                                    {/* CHECK OUT */}

                                                    <td className="py-3 px-2 text-gray-700">

                                                        {formatTime(
                                                            record.check_out
                                                        )}

                                                    </td>


                                                    {/* WORKED HOURS */}

                                                    <td className="py-3 px-2 text-gray-700">

                                                        {worked ? (
                                                            <span>
                                                                {worked.hours}h{' '}
                                                                {worked.minutes}m
                                                            </span>
                                                        ) : (
                                                            '—'
                                                        )}

                                                    </td>


                                                    {/* EXTRA HOURS */}

                                                    <td className="py-3 px-2">

                                                        {extra ? (

                                                            <span className="text-orange-600 font-medium">

                                                                +{extra.hours}h{' '}
                                                                {extra.minutes}m

                                                            </span>

                                                        ) : (
                                                            '—'
                                                        )}

                                                    </td>


                                                    {/* STATUS */}

                                                    <td className="py-3 px-2">

                                                        <StatusBadge
                                                            status={
                                                                status
                                                            }
                                                        />

                                                    </td>

                                                </tr>

                                            )
                                        }
                                    )}

                                </tbody>

                            </table>

                        </div>

                    ) : (

                        /* ================================= */
                        /* NO RECORD */
                        /* ================================= */

                        <div className="py-12 text-center">

                            <div className="text-4xl mb-3">
                                📅
                            </div>


                            <h3 className="text-sm font-medium text-gray-700">
                                No attendance record
                            </h3>


                            <p className="text-sm text-gray-500 mt-1">

                                {selectedDate === 'all'
                                    ? 'You do not have any attendance records yet.'
                                    : `No attendance record found for ${formatDate(
                                        selectedDate
                                    )}.`}

                            </p>

                        </div>

                    )}

                </div>

            </main>

        </div>
    )
}


/* ================================= */
/* STATUS BADGE */
/* ================================= */

function StatusBadge({
    status,
}: {
    status: string
}) {

    const styles: Record<string, string> = {

        present:
            'bg-green-100 text-green-700',

        half_day:
            'bg-yellow-100 text-yellow-700',

        absent:
            'bg-red-100 text-red-700',

        leave:
            'bg-blue-100 text-blue-700',

    }


    const labels: Record<string, string> = {

        present:
            'Present',

        half_day:
            'Half Day',

        absent:
            'Absent',

        leave:
            'Leave',

    }


    return (

        <span
            className={`inline-flex px-2.5 py-1 rounded text-xs font-medium ${styles[status] ??
                'bg-gray-100 text-gray-600'
                }`}
        >
            {labels[status] ?? status}
        </span>

    )
}