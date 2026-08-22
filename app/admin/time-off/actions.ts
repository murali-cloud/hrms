'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approveTimeOffRequest(
    requestId: string
) {
    const supabase = await createClient()

    // =====================================================
    // 1. GET LOGGED-IN ADMIN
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
    // 2. VERIFY ADMIN / HR
    // =====================================================

    const {
        data: adminProfile,
        error: adminError,
    } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', user.id)
        .single()

    if (
        adminError ||
        !adminProfile ||
        !['admin', 'hr'].includes(
            adminProfile.role
        )
    ) {
        return {
            error:
                'You do not have permission to approve requests.',
        }
    }

    // =====================================================
    // 3. GET REQUEST
    // =====================================================

    const {
        data: request,
        error: requestError,
    } = await supabase
        .from('time_off_requests')
        .select(`
            id,
            profile_id,
            time_off_type_id,
            days,
            status
        `)
        .eq('id', requestId)
        .single()

    if (requestError || !request) {
        console.error(
            'Request error:',
            requestError
        )

        return {
            error: 'Time off request not found.',
        }
    }

    // =====================================================
    // 4. CHECK REQUEST STATUS
    // =====================================================

    if (request.status !== 'pending') {
        return {
            error:
                `This request is already ${request.status}.`,
        }
    }

    // =====================================================
    // 5. GET TIME OFF TYPE
    // =====================================================

    const {
        data: timeOffType,
        error: typeError,
    } = await supabase
        .from('time_off_types')
        .select(`
            id,
            name,
            code
        `)
        .eq('id', request.time_off_type_id)
        .single()

    if (typeError || !timeOffType) {
        console.error(
            'Time off type error:',
            typeError
        )

        return {
            error: 'Time off type not found.',
        }
    }

    // =====================================================
    // 6. UPDATE BALANCE
    // =====================================================

    if (timeOffType.code !== 'UNPAID') {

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
            .eq(
                'profile_id',
                request.profile_id
            )
            .eq(
                'time_off_type_id',
                request.time_off_type_id
            )
            .maybeSingle()

        if (balanceError) {
            console.error(
                'Balance fetch error:',
                balanceError
            )

            return {
                error:
                    'Unable to fetch employee leave balance.',
            }
        }

        if (!balance) {
            return {
                error:
                    `No ${timeOffType.name} balance found for this employee.`,
            }
        }

        // -----------------------------------------------
        // Current values
        // -----------------------------------------------

        const allocatedDays =
            Number(balance.allocated_days) || 0

        const usedDays =
            Number(balance.used_days) || 0

        const requestedDays =
            Number(request.days) || 0

        const remainingDays =
            allocatedDays - usedDays

        console.log(
            'TIME OFF APPROVAL BALANCE:',
            {
                employee:
                    request.profile_id,
                type:
                    timeOffType.name,
                allocatedDays,
                usedDays,
                requestedDays,
                remainingDays,
            }
        )

        // -----------------------------------------------
        // Check balance
        // -----------------------------------------------

        if (
            requestedDays >
            remainingDays
        ) {
            return {
                error:
                    `Insufficient ${timeOffType.name} balance. ` +
                    `Available: ${remainingDays}, ` +
                    `Requested: ${requestedDays}.`,
            }
        }

        // -----------------------------------------------
        // Calculate new used days
        // -----------------------------------------------

        const newUsedDays =
            usedDays + requestedDays

        // -----------------------------------------------
        // UPDATE BALANCE
        // -----------------------------------------------

        const {
            data: updatedBalance,
            error: updateBalanceError,
        } = await supabase
            .from('time_off_balances')
            .update({
                used_days: newUsedDays,
            })
            .eq(
                'id',
                balance.id
            )
            .select(`
                id,
                allocated_days,
                used_days,
                time_off_type_id
            `)
            .single()

        if (updateBalanceError) {
            console.error(
                'Balance update error:',
                updateBalanceError
            )

            return {
                error:
                    'Failed to update employee leave balance.',
            }
        }

        console.log(
            'BALANCE UPDATED:',
            updatedBalance
        )
    }

    // =====================================================
    // 7. APPROVE REQUEST
    // =====================================================

    const {
        error: approveError,
    } = await supabase
        .from('time_off_requests')
        .update({
            status: 'approved',
            reviewed_by: user.id,
            reviewed_at:
                new Date().toISOString(),
        })
        .eq('id', requestId)
        .eq('status', 'pending')

    if (approveError) {
        console.error(
            'Approval error:',
            approveError
        )

        return {
            error:
                'Failed to approve time off request.',
        }
    }

    // =====================================================
    // 8. REFRESH BOTH SIDES
    // =====================================================

    revalidatePath('/admin/time-off')
    revalidatePath('/time-off')

    return {
        success: true,
        message:
            'Time off request approved and balance updated.',
    }
}