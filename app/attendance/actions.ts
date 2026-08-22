'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'


/**
 * Get today's date according to the configured timezone.
 *
 * Example:
 *
 * Asia/Kolkata
 * → 2026-08-22
 */
function getTodayDate(timezone: string = 'Asia/Kolkata') {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date())
}


/**
 * Convert:
 *
 * 18:00:00
 *
 * into:
 *
 * 1080 minutes
 */
function timeToMinutes(time: string): number {
    const [hours, minutes] = time
        .split(':')
        .map(Number)

    return hours * 60 + minutes
}


/**
 * Get the current time in the configured timezone.
 *
 * Example:
 *
 * 18:30 → 1110 minutes
 */
function getCurrentTimeMinutes(
    timezone: string
): number {

    const parts = new Intl.DateTimeFormat(
        'en-US',
        {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }
    ).formatToParts(new Date())

    const hour = Number(
        parts.find(
            (part) => part.type === 'hour'
        )?.value ?? 0
    )

    const minute = Number(
        parts.find(
            (part) => part.type === 'minute'
        )?.value ?? 0
    )

    return hour * 60 + minute
}


/**
 * Get office settings.
 */
async function getOfficeSettings(
    supabase: Awaited<ReturnType<typeof createClient>>
) {

    const { data } = await supabase
        .from('office_settings')
        .select(
            'office_start_time, office_end_time, timezone'
        )
        .single()

    return {
        officeStartTime:
            data?.office_start_time ?? '09:00:00',

        officeEndTime:
            data?.office_end_time ?? '18:00:00',

        timezone:
            data?.timezone ?? 'Asia/Kolkata',
    }
}


/* ================================================= */
/* CHECK IN */
/* ================================================= */

export async function checkIn() {

    const supabase = await createClient()

    // -----------------------------------------
    // AUTHENTICATION
    // -----------------------------------------

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return {
            error: 'Not authenticated',
        }
    }


    // -----------------------------------------
    // OFFICE SETTINGS
    // -----------------------------------------

    const {
        officeStartTime,
        officeEndTime,
        timezone,
    } = await getOfficeSettings(supabase)


    // -----------------------------------------
    // TODAY
    // -----------------------------------------

    const today =
        getTodayDate(timezone)


    // -----------------------------------------
    // CHECK EXISTING ATTENDANCE
    // -----------------------------------------

    const { data: existing, error: findError } =
        await supabase
            .from('attendance')
            .select(
                'id, check_in, check_out, status'
            )
            .eq(
                'employee_id',
                user.id
            )
            .eq(
                'date',
                today
            )
            .maybeSingle()


    if (findError) {
        return {
            error: findError.message,
        }
    }


    // -----------------------------------------
    // ALREADY CHECKED IN
    // -----------------------------------------

    if (existing?.check_in) {

        return {
            error:
                'Already checked in today',
        }

    }


    // -----------------------------------------
    // CHECK-IN TIME
    // -----------------------------------------

    const checkInTime =
        new Date().toISOString()


    // -----------------------------------------
    // INITIAL STATUS
    //
    // We don't finalize the attendance
    // until checkout.
    // -----------------------------------------

    const initialStatus = 'half_day'


    // -----------------------------------------
    // EXISTING ROW
    // -----------------------------------------

    if (existing) {

        const { error } =
            await supabase
                .from('attendance')
                .update({
                    check_in:
                        checkInTime,

                    status:
                        initialStatus,
                })
                .eq(
                    'id',
                    existing.id
                )


        if (error) {
            return {
                error: error.message,
            }
        }

    }

    // -----------------------------------------
    // CREATE NEW ROW
    // -----------------------------------------

    else {

        const { error } =
            await supabase
                .from('attendance')
                .insert({

                    employee_id:
                        user.id,

                    date:
                        today,

                    check_in:
                        checkInTime,

                    check_out:
                        null,

                    status:
                        initialStatus,
                })


        if (error) {
            return {
                error: error.message,
            }
        }

    }


    // -----------------------------------------
    // REFRESH PAGES
    // -----------------------------------------

    revalidatePath('/employees')
    revalidatePath('/attendance')

    return {
        success: true,
    }
}


/* ================================================= */
/* CHECK OUT */
/* ================================================= */

export async function checkOut() {

    const supabase = await createClient()

    // -----------------------------------------
    // AUTHENTICATION
    // -----------------------------------------

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return {
            error: 'Not authenticated',
        }
    }


    // -----------------------------------------
    // OFFICE SETTINGS
    // -----------------------------------------

    const {
        officeEndTime,
        timezone,
    } = await getOfficeSettings(supabase)


    // -----------------------------------------
    // TODAY
    // -----------------------------------------

    const today =
        getTodayDate(timezone)


    // -----------------------------------------
    // FIND TODAY'S ATTENDANCE
    // -----------------------------------------

    const {
        data: existing,
        error: findError,
    } = await supabase
        .from('attendance')
        .select(
            'id, check_in, check_out'
        )
        .eq(
            'employee_id',
            user.id
        )
        .eq(
            'date',
            today
        )
        .maybeSingle()


    if (findError) {

        return {
            error: findError.message,
        }

    }


    // -----------------------------------------
    // NOT CHECKED IN
    // -----------------------------------------

    if (
        !existing ||
        !existing.check_in
    ) {

        return {
            error:
                'You have not checked in today',
        }

    }


    // -----------------------------------------
    // ALREADY CHECKED OUT
    // -----------------------------------------

    if (existing.check_out) {

        return {
            error:
                'Already checked out today',
        }

    }


    // -----------------------------------------
    // CHECKOUT TIME
    // -----------------------------------------

    const checkoutTime =
        new Date().toISOString()


    // -----------------------------------------
    // CURRENT TIME IN OFFICE TIMEZONE
    // -----------------------------------------

    const currentMinutes =
        getCurrentTimeMinutes(
            timezone
        )


    // -----------------------------------------
    // OFFICE END TIME
    // -----------------------------------------

    const officeEndMinutes =
        timeToMinutes(
            officeEndTime
        )


    // -----------------------------------------
    // DETERMINE STATUS
    //
    // Before office end:
    // → Half Day
    //
    // At/after office end:
    // → Present
    // -----------------------------------------

    const status =
        currentMinutes <
        officeEndMinutes
            ? 'half_day'
            : 'present'


    // -----------------------------------------
    // UPDATE ATTENDANCE
    // -----------------------------------------

    const { error } =
        await supabase
            .from('attendance')
            .update({

                check_out:
                    checkoutTime,

                status:
                    status,

            })
            .eq(
                'id',
                existing.id
            )


    if (error) {

        return {
            error: error.message,
        }

    }


    // -----------------------------------------
    // REFRESH
    // -----------------------------------------

    revalidatePath('/employees')
    revalidatePath('/attendance')

    return {
        success: true,
    }
}


/* ================================================= */
/* GET TODAY ATTENDANCE */
/* ================================================= */

export async function getTodayAttendance() {

    const supabase = await createClient()

    // -----------------------------------------
    // AUTHENTICATION
    // -----------------------------------------

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return null
    }


    // -----------------------------------------
    // OFFICE SETTINGS
    // -----------------------------------------

    const {
        timezone,
    } = await getOfficeSettings(
        supabase
    )


    // -----------------------------------------
    // TODAY
    // -----------------------------------------

    const today =
        getTodayDate(timezone)


    // -----------------------------------------
    // GET EMPLOYEE ATTENDANCE
    // -----------------------------------------

    const { data } =
        await supabase
            .from('attendance')
            .select('*')
            .eq(
                'employee_id',
                user.id
            )
            .eq(
                'date',
                today
            )
            .maybeSingle()


    return data
}