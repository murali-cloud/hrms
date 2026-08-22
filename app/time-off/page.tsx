import { createClient } from '@/lib/supabase/server'
import TimeOffRequestModal from './components/TimeOffRequestModal'
import {
    mockTimeOffBalances,
    mockTimeOffRequests,
    mockTimeOffTypes,
} from '@/lib/mockData'

export default async function TimeOffPage() {
    const supabase = await createClient()

    // =====================================================
    // 1. GET LOGGED-IN USER
    // =====================================================

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return (
            <div className="p-6">
                <h1 className="text-xl font-semibold">
                    Not authenticated
                </h1>
            </div>
        )
    }

    // =====================================================
    // 2. GET EMPLOYEE PROFILE
    // =====================================================

    const {
        data: profile,
        error: profileError,
    } = await supabase
        .from('profiles')
        .select(`
            id,
            login_id,
            full_name,
            email,
            role,
            department,
            designation
        `)
        .eq('id', user.id)
        .single()

    if (profileError || !profile) {
        console.error(
            'Profile error:',
            profileError
        )

        return (
            <div className="p-6">
                <h1 className="text-xl font-semibold">
                    Employee profile not found
                </h1>
            </div>
        )
    }

    // =====================================================
    // 3. GET ACTIVE TIME OFF TYPES
    // =====================================================

    const {
        data: timeOffTypes,
        error: timeOffTypesError,
    } = await supabase
        .from('time_off_types')
        .select(`
            id,
            name,
            code
        `)
        .eq('is_active', true)
        .order('name')

    if (timeOffTypesError) {
        console.error(
            'Time off types error:',
            timeOffTypesError
        )
    }

    // =====================================================
    // 4. GET EMPLOYEE BALANCES
    // =====================================================

    const {
        data: balances,
        error: balanceError,
    } = await supabase
        .from('time_off_balances')
        .select(`
            id,
            allocated_days,
            used_days,
            time_off_type_id,
            time_off_types (
                id,
                name,
                code
            )
        `)
        .eq('profile_id', profile.id)

    if (balanceError) {
        console.error(
            'Balance error:',
            balanceError
        )
    }

    // =====================================================
    // 5. GET EMPLOYEE TIME OFF REQUEST HISTORY
    // =====================================================

    const {
        data: requests,
        error: requestError,
    } = await supabase
        .from('time_off_requests')
        .select(`
            id,
            start_date,
            end_date,
            days,
            reason,
            attachment_url,
            status,
            rejection_reason,
            created_at,

            time_off_types (
                id,
                name,
                code
            )
        `)
        .eq('profile_id', profile.id)
        .order('created_at', {
            ascending: false,
        })

    if (requestError) {
        console.error(
            'Request error:',
            requestError
        )
    }

    const employeeRequests = requests?.length ? requests : mockTimeOffRequests
    const employeeBalances = balances?.length ? balances : mockTimeOffBalances
    const displayTimeOffTypes = timeOffTypes?.length ? timeOffTypes : mockTimeOffTypes

    // =====================================================
    // 6. REQUEST COUNTS
    // =====================================================

    const pendingCount =
        employeeRequests.filter(
            (request) =>
                request.status === 'pending'
        ).length

    const approvedCount =
        employeeRequests.filter(
            (request) =>
                request.status === 'approved'
        ).length

    const rejectedCount =
        employeeRequests.filter(
            (request) =>
                request.status === 'rejected'
        ).length

    // =====================================================
    // 7. PAGE UI
    // =====================================================

    return (
        <main className="p-6">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                    <h1 className="text-2xl font-bold">
                        Time Off
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Welcome, {profile.full_name}
                    </p>

                </div>

                <TimeOffRequestModal
                    timeOffTypes={displayTimeOffTypes}
                />

            </div>

            {/* =================================================
                BALANCE CARDS
            ================================================= */}

            <div className="mt-6">

                <h2 className="mb-4 text-lg font-semibold">
                    My Time Off Balance
                </h2>

                {employeeBalances.length === 0 ? (

                    <div className="rounded-xl border bg-white p-5">

                        <p className="text-sm text-gray-500">
                            No time off balance has been assigned yet.
                        </p>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                        {employeeBalances.map(
                            (balance) => {

                                const type =
                                    balance.time_off_types as any

                                const allocated =
                                    Number(
                                        balance.allocated_days
                                    )

                                const used =
                                    Number(
                                        balance.used_days
                                    )

                                const available =
                                    Math.max(
                                        allocated - used,
                                        0
                                    )

                                return (

                                    <div
                                        key={balance.id}
                                        className="rounded-xl border bg-white p-5 shadow-sm"
                                    >

                                        <p className="text-sm font-medium text-gray-500">
                                            {type?.name ??
                                                'Time Off'}
                                        </p>

                                        <div className="mt-3 flex items-end justify-between">

                                            <div>

                                                <p className="text-3xl font-bold">
                                                    {available}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    Available days
                                                </p>

                                            </div>

                                            <div className="text-right">

                                                <p className="text-xs text-gray-500">
                                                    Used: {used}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    Total: {allocated}
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                )
                            }
                        )}

                    </div>

                )}

            </div>

            {/* =================================================
                REQUEST SUMMARY
            ================================================= */}

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

                {/* Pending */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">

                    <p className="text-sm text-gray-500">
                        Pending Requests
                    </p>

                    <p className="mt-2 text-3xl font-bold text-yellow-600">
                        {pendingCount}
                    </p>

                </div>

                {/* Approved */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">

                    <p className="text-sm text-gray-500">
                        Admin Approved
                    </p>

                    <p className="mt-2 text-3xl font-bold text-green-600">
                        {approvedCount}
                    </p>

                </div>

                {/* Rejected */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">

                    <p className="text-sm text-gray-500">
                        Admin Rejected
                    </p>

                    <p className="mt-2 text-3xl font-bold text-red-600">
                        {rejectedCount}
                    </p>

                </div>

            </div>

            {/* =================================================
                REQUEST HISTORY
            ================================================= */}

            <div className="mt-8 rounded-xl border bg-white shadow-sm">

                {/* History Header */}

                <div className="border-b p-5">

                    <h2 className="text-lg font-semibold">
                        My Time Off History
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Track your submitted time off requests
                        and approval status.
                    </p>

                </div>

                {/* =================================================
                    NO REQUESTS
                ================================================= */}

                {employeeRequests.length === 0 ? (

                    <div className="p-8 text-center">

                        <p className="text-sm text-gray-500">
                            You have not submitted any time off requests yet.
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                            Click "Request Time Off" to submit your first request.
                        </p>

                    </div>

                ) : (

                    /* =================================================
                       DESKTOP TABLE
                    ================================================= */

                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            <thead className="border-b bg-gray-50">

                                <tr>

                                    <th className="px-5 py-3 font-medium">
                                        Time Off
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Start Date
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        End Date
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Days
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Reason
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Status
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        Submitted
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {employeeRequests.map(
                                    (request) => {

                                        const timeOffType =
                                            request.time_off_types as any

                                        return (

                                            <tr
                                                key={request.id}
                                                className="border-b last:border-0 hover:bg-gray-50"
                                            >

                                                {/* =================================================
                                                    TIME OFF TYPE
                                                ================================================= */}

                                                <td className="px-5 py-4">

                                                    <p className="font-medium">
                                                        {timeOffType?.name ??
                                                            'Unknown'}
                                                    </p>

                                                    {timeOffType?.code && (
                                                        <p className="text-xs text-gray-400">
                                                            {timeOffType.code}
                                                        </p>
                                                    )}

                                                </td>

                                                {/* =================================================
                                                    START DATE
                                                ================================================= */}

                                                <td className="px-5 py-4">

                                                    {request.start_date}

                                                </td>

                                                {/* =================================================
                                                    END DATE
                                                ================================================= */}

                                                <td className="px-5 py-4">

                                                    {request.end_date}

                                                </td>

                                                {/* =================================================
                                                    DAYS
                                                ================================================= */}

                                                <td className="px-5 py-4 font-medium">

                                                    {request.days}

                                                </td>

                                                {/* =================================================
                                                    REASON
                                                ================================================= */}

                                                <td className="max-w-[250px] px-5 py-4">

                                                    <p className="truncate text-gray-600">
                                                        {request.reason ||
                                                            'No reason provided'}
                                                    </p>

                                                </td>

                                                {/* =================================================
                                                    STATUS
                                                ================================================= */}

                                                <td className="px-5 py-4">

                                                    {request.status ===
                                                        'pending' && (

                                                        <span className="inline-flex rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
                                                            Pending
                                                        </span>

                                                    )}

                                                    {request.status ===
                                                        'approved' && (

                                                        <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                                            Admin Approved
                                                        </span>

                                                    )}

                                                    {request.status ===
                                                        'rejected' && (

                                                        <div className="flex flex-col gap-1">

                                                            <span className="inline-flex w-fit rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                                                                Admin Rejected
                                                            </span>

                                                            {request.rejection_reason && (

                                                                <p className="max-w-[220px] text-xs text-red-600">
                                                                    {request.rejection_reason}
                                                                </p>

                                                            )}

                                                        </div>

                                                    )}

                                                    {![
                                                        'pending',
                                                        'approved',
                                                        'rejected',
                                                    ].includes(
                                                        request.status
                                                    ) && (

                                                        <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                                                            {request.status}
                                                        </span>

                                                    )}

                                                </td>

                                                {/* =================================================
                                                    CREATED DATE
                                                ================================================= */}

                                                <td className="px-5 py-4 text-xs text-gray-500">

                                                    {new Date(
                                                        request.created_at
                                                    ).toLocaleDateString(
                                                        'en-IN',
                                                        {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        }
                                                    )}

                                                </td>

                                            </tr>

                                        )
                                    }
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </main>
    )
}