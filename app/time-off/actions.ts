'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTimeOffRequest(
    formData: FormData
) {
    const supabase = await createClient()

    // =====================================================
    // 1. GET LOGGED-IN EMPLOYEE
    // =====================================================

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return {
            error: 'Not authenticated.',
        }
    }

    // =====================================================
    // 2. GET FORM VALUES
    // =====================================================

    const timeOffTypeId =
        formData.get('timeOffTypeId')?.toString().trim()

    const startDate =
        formData.get('startDate')?.toString().trim()

    const endDate =
        formData.get('endDate')?.toString().trim()

    const reason =
        formData.get('reason')?.toString().trim() || null

    // =====================================================
    // 3. BASIC VALIDATION
    // =====================================================

    if (!timeOffTypeId || !startDate || !endDate) {
        return {
            error: 'Please fill all required fields.',
        }
    }

    if (endDate < startDate) {
        return {
            error: 'End date cannot be before start date.',
        }
    }

    // =====================================================
    // 4. CALCULATE NUMBER OF DAYS
    // =====================================================

    const start = new Date(
        `${startDate}T00:00:00`
    )

    const end = new Date(
        `${endDate}T00:00:00`
    )

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
    ) {
        return {
            error: 'Invalid date selected.',
        }
    }

    const difference =
        end.getTime() - start.getTime()

    const days =
        Math.floor(
            difference /
            (1000 * 60 * 60 * 24)
        ) + 1

    if (days <= 0) {
        return {
            error: 'Invalid number of days.',
        }
    }

    // =====================================================
    // 5. GET TIME OFF TYPE
    // =====================================================

    const {
        data: leaveType,
        error: leaveTypeError,
    } = await supabase
        .from('time_off_types')
        .select(`
      id,
      name,
      code
    `)
        .eq('id', timeOffTypeId)
        .eq('is_active', true)
        .single()

    if (leaveTypeError || !leaveType) {
        console.error(
            'Time off type error:',
            leaveTypeError
        )

        return {
            error: 'Invalid or inactive time off type.',
        }
    }

    // =====================================================
    // 6. GET EMPLOYEE BALANCE
    // =====================================================

    const {
        data: balance,
        error: balanceError,
    } = await supabase
        .from('time_off_balances')
        .select(`
      id,
      allocated_days,
      used_days,
      time_off_type_id
    `)
        .eq('profile_id', user.id)
        .eq(
            'time_off_type_id',
            timeOffTypeId
        )
        .single()

    // =====================================================
    // 7. HANDLE BALANCE
    // =====================================================

    // Unpaid leave does not require a balance.
    if (leaveType.code !== 'UNPAID') {

        if (balanceError || !balance) {
            console.error(
                'Balance error:',
                balanceError
            )

            return {
                error: 'Leave balance not found.',
            }
        }

        const allocatedDays =
            Number(balance.allocated_days)

        const usedDays =
            Number(balance.used_days)

        const availableDays =
            allocatedDays - usedDays

        // ===================================================
        // CHECK AVAILABLE BALANCE
        // ===================================================

        if (days > availableDays) {
            return {
                error:
                    `Only ${availableDays} day(s) are available ` +
                    `for ${leaveType.name}.`,
            }
        }
    }

    // =====================================================
    // 8. CHECK FOR OVERLAPPING REQUESTS
    // =====================================================

    const {
        data: existingRequests,
        error: existingRequestError,
    } = await supabase
        .from('time_off_requests')
        .select(`
      id,
      start_date,
      end_date,
      status
    `)
        .eq('profile_id', user.id)
        .in('status', [
            'pending',
            'approved',
        ])
        .lte('start_date', endDate)
        .gte('end_date', startDate)

    if (existingRequestError) {
        console.error(
            'Existing request error:',
            existingRequestError
        )

        return {
            error:
                'Unable to check existing time off requests.',
        }
    }

    if (
        existingRequests &&
        existingRequests.length > 0
    ) {
        return {
            error:
                'You already have a pending or approved time off request for these dates.',
        }
    }

    // =====================================================
    // 9. CREATE REQUEST
    // =====================================================
    //
    // IMPORTANT:
    //
    // New requests ALWAYS start as:
    //
    // pending
    //
    // Admin later changes:
    //
    // pending → approved
    //
    // or:
    //
    // pending → rejected
    //
    // =====================================================

    const {
        error: insertError,
    } = await supabase
        .from('time_off_requests')
        .insert({
            profile_id: user.id,

            time_off_type_id:
                timeOffTypeId,

            start_date:
                startDate,

            end_date:
                endDate,

            days,

            reason,

            status: 'pending',
        })

    if (insertError) {
        console.error(
            'Time off request insert error:',
            insertError
        )

        return {
            error:
                'Failed to submit time off request.',
        }
    }

    // =====================================================
    // 10. REFRESH EMPLOYEE PAGE
    // =====================================================

    revalidatePath('/time-off')

    // Also refresh admin requests.
    revalidatePath('/admin/time-off')

    // =====================================================
    // 11. SUCCESS
    // =====================================================

    return {
        success: true,
        message:
            'Time off request submitted successfully. It is now pending admin approval.',
    }
}