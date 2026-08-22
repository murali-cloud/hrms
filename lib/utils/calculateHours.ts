export type WorkedTime = {
    hours: number
    minutes: number
    totalMinutes: number
}

export type AttendanceStatus =
    | 'present'
    | 'half_day'


/**
 * Convert a time string into minutes from midnight.
 *
 * Example:
 *
 * "09:00:00" → 540
 * "18:00:00" → 1080
 * "19:30:00" → 1170
 */
function timeToMinutes(time: string): number {
    const [hours, minutes] = time
        .split(':')
        .map(Number)

    if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes)
    ) {
        return 0
    }

    return hours * 60 + minutes
}


/**
 * Get the time of a timestamp as minutes from midnight.
 *
 * Example:
 *
 * 18:30 → 1110 minutes
 */
function timestampToMinutes(
    timestamp: string
): number | null {

    const date = new Date(timestamp)

    if (Number.isNaN(date.getTime())) {
        return null
    }

    return (
        date.getHours() * 60 +
        date.getMinutes()
    )
}


/**
 * Calculate the employee's actual worked hours.
 *
 * Example:
 *
 * Check In  = 09:10
 * Check Out = 18:20
 *
 * Worked = 9h 10m
 */
export function calculateWorkedHours(
    checkIn: string | null,
    checkOut: string | null
): WorkedTime | null {

    // Employee has not checked in
    // or has not checked out yet.
    if (!checkIn || !checkOut) {
        return null
    }

    const start = new Date(checkIn).getTime()
    const end = new Date(checkOut).getTime()

    // Invalid timestamps
    if (
        Number.isNaN(start) ||
        Number.isNaN(end)
    ) {
        return null
    }

    const totalMinutes = Math.floor(
        (end - start) / (1000 * 60)
    )

    // Checkout cannot be before check-in
    if (totalMinutes < 0) {
        return null
    }

    return {
        hours: Math.floor(totalMinutes / 60),
        minutes: totalMinutes % 60,
        totalMinutes,
    }
}


/**
 * Calculate extra hours.
 *
 * Extra hours start ONLY after the
 * Admin-configured office end time.
 *
 * Example:
 *
 * Office End = 18:00
 * Check Out  = 19:30
 *
 * Extra = 1h 30m
 */
export function calculateExtraHours(
    checkOut: string | null,
    officeEndTime: string
): WorkedTime | null {

    // Employee has not checked out yet
    if (!checkOut) {
        return null
    }

    const checkoutMinutes =
        timestampToMinutes(checkOut)

    if (checkoutMinutes === null) {
        return null
    }

    const officeEndMinutes =
        timeToMinutes(officeEndTime)

    const extraMinutes =
        checkoutMinutes - officeEndMinutes

    // Employee checked out before
    // or exactly at office closing time.
    if (extraMinutes <= 0) {
        return null
    }

    return {
        hours: Math.floor(
            extraMinutes / 60
        ),

        minutes:
            extraMinutes % 60,

        totalMinutes:
            extraMinutes,
    }
}


/**
 * Determine attendance status.
 *
 * RULE:
 *
 * Checkout >= Office End
 *      → Present
 *
 * Checkout < Office End
 *      → Half Day
 *
 * No checkout
 *      → Present
 *
 *
 * Example:
 *
 * Office End = 18:00
 *
 * Checkout 18:00 → Present
 * Checkout 18:30 → Present
 * Checkout 19:30 → Present
 *
 * Checkout 17:59 → Half Day
 * Checkout 17:00 → Half Day
 */
export function calculateAttendanceStatus(
    checkOut: string | null,
    officeEndTime: string
): AttendanceStatus {

    /**
     * Employee is still working.
     *
     * Don't mark the employee as half day
     * while they are still inside the office.
     */
    if (!checkOut) {
        return 'present'
    }

    const checkoutMinutes =
        timestampToMinutes(checkOut)

    if (checkoutMinutes === null) {
        return 'present'
    }

    const officeEndMinutes =
        timeToMinutes(officeEndTime)

    /**
     * Employee completed the office timing.
     */
    if (
        checkoutMinutes >=
        officeEndMinutes
    ) {
        return 'present'
    }

    /**
     * Employee checked out before
     * office closing time.
     */
    return 'half_day'
}