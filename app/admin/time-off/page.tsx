import { createClient } from '@/lib/supabase/server'
import TimeOffActions from './components/TimeOffActions'
import { mockTimeOffTypes } from '@/lib/mockData'

export default async function AdminTimeOffPage() {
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
    // 2. GET ADMIN / HR PROFILE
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
                    Profile not found
                </h1>
            </div>
        )
    }

    // =====================================================
    // 3. ADMIN / HR ACCESS CHECK
    // =====================================================

    if (
        profile.role !== 'admin' &&
        profile.role !== 'hr'
    ) {
        return (
            <div className="p-6">
                <h1 className="text-xl font-semibold">
                    Access Denied
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    You do not have permission to view this page.
                </p>
            </div>
        )
    }

    // =====================================================
    // 4. GET ALL TIME OFF REQUESTS
    // =====================================================
    //
    // IMPORTANT:
    //
    // time_off_requests has TWO foreign keys
    // pointing to profiles:
    //
    // profile_id  -> profiles.id
    // reviewed_by -> profiles.id
    //
    // Therefore we explicitly use:
    //
    // profiles!time_off_requests_profile_id_fkey
    //
    // =====================================================

    const {
        data: requests,
        error: requestError,
    } = await supabase
        .from('time_off_requests')
        .select(`
            id,
            profile_id,
            start_date,
            end_date,
            days,
            reason,
            attachment_url,
            status,
            rejection_reason,
            created_at,
            reviewed_by,
            reviewed_at,

            time_off_types (
                id,
                name,
                code
            ),

            profiles!time_off_requests_profile_id_fkey (
                id,
                login_id,
                full_name,
                email,
                department,
                designation
            )
        `)
        .order('created_at', {
            ascending: false,
        })

    if (requestError) {
        console.error(
            'Time off request error:',
            requestError
        )
    }

    // =====================================================
    // 5. REQUEST COUNTS
    // =====================================================

    const allRequests = requests?.length ? requests : [{
        id: 'mock-admin-request-1',
        profile_id: 'mock-olivia',
        start_date: '2026-08-24',
        end_date: '2026-08-25',
        days: 2,
        reason: 'Family appointment',
        attachment_url: null,
        status: 'pending',
        rejection_reason: null,
        created_at: '2026-08-20T09:00:00.000Z',
        reviewed_by: null,
        reviewed_at: null,
        time_off_types: mockTimeOffTypes[0],
        profiles: {
            id: 'mock-olivia',
            login_id: 'olivia.martin',
            full_name: 'Olivia Martin',
            email: 'olivia.martin@example.com',
            department: 'Operations',
            designation: 'People Associate',
        },
    }]

    const pendingRequests =
        allRequests.filter(
            (request) =>
                request.status === 'pending'
        )

    const approvedRequests =
        allRequests.filter(
            (request) =>
                request.status === 'approved'
        )

    const rejectedRequests =
        allRequests.filter(
            (request) =>
                request.status === 'rejected'
        )

    // =====================================================
    // 6. PAGE
    // =====================================================

    return (
        <main className="p-6">

            {/* =================================================
                HEADER
            ================================================= */}

            <div>
                <h1 className="text-2xl font-bold">
                    Time Off
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage employee time off requests
                </p>
            </div>

            {/* =================================================
                SUMMARY CARDS
            ================================================= */}

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">

                {/* Total */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Requests
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {allRequests.length}
                    </p>
                </div>

                {/* Pending */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Pending
                    </p>

                    <p className="mt-2 text-3xl font-bold text-yellow-600">
                        {pendingRequests.length}
                    </p>
                </div>

                {/* Approved */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Approved
                    </p>

                    <p className="mt-2 text-3xl font-bold text-green-600">
                        {approvedRequests.length}
                    </p>
                </div>

                {/* Rejected */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Rejected
                    </p>

                    <p className="mt-2 text-3xl font-bold text-red-600">
                        {rejectedRequests.length}
                    </p>
                </div>

            </div>

            {/* =================================================
                REQUEST TABLE
            ================================================= */}

            <div className="mt-8 rounded-xl border bg-white shadow-sm">

                {/* Header */}

                <div className="border-b p-5">

                    <h2 className="text-lg font-semibold">
                        Employee Time Off Requests
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Review and manage requests from employees.
                    </p>

                </div>

                {/* No Requests */}

                {allRequests.length === 0 ? (

                    <div className="p-8 text-center">

                        <p className="text-sm text-gray-500">
                            No time off requests found.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            {/* =================================================
                                TABLE HEADER
                            ================================================= */}

                            <thead className="border-b bg-gray-50">

                                <tr>

                                    <th className="px-5 py-3 font-medium">
                                        Employee
                                    </th>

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
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            {/* =================================================
                                TABLE BODY
                            ================================================= */}

                            <tbody>

                                {allRequests.map(
                                    (request) => {

                                        const employee =
                                            request.profiles as any

                                        const timeOffType =
                                            request.time_off_types as any

                                        return (

                                            <tr
                                                key={request.id}
                                                className="border-b last:border-0 hover:bg-gray-50"
                                            >

                                                {/* Employee */}

                                                <td className="px-5 py-4">

                                                    <div>

                                                        <p className="font-medium">
                                                            {employee?.full_name ??
                                                                'Unknown Employee'}
                                                        </p>

                                                        <p className="text-xs text-gray-500">
                                                            {employee?.login_id ??
                                                                'No Login ID'}
                                                        </p>

                                                        {employee?.department && (
                                                            <p className="text-xs text-gray-400">
                                                                {employee.department}
                                                            </p>
                                                        )}

                                                    </div>

                                                </td>

                                                {/* Time Off */}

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

                                                {/* Start Date */}

                                                <td className="px-5 py-4">
                                                    {request.start_date}
                                                </td>

                                                {/* End Date */}

                                                <td className="px-5 py-4">
                                                    {request.end_date}
                                                </td>

                                                {/* Days */}

                                                <td className="px-5 py-4 font-medium">
                                                    {request.days}
                                                </td>

                                                {/* Reason */}

                                                <td className="max-w-[220px] px-5 py-4">

                                                    <p className="truncate text-gray-600">
                                                        {request.reason ||
                                                            'No reason provided'}
                                                    </p>

                                                </td>

                                                {/* Status */}

                                                <td className="px-5 py-4">

                                                    {request.status ===
                                                        'pending' && (

                                                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
                                                            Pending
                                                        </span>

                                                    )}

                                                    {request.status ===
                                                        'approved' && (

                                                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                                            Approved
                                                        </span>

                                                    )}

                                                    {request.status ===
                                                        'rejected' && (

                                                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                                                            Rejected
                                                        </span>

                                                    )}

                                                </td>

                                                {/* Action */}

                                                <td className="px-5 py-4">

                                                    {request.status ===
                                                        'pending' ? (

                                                        <TimeOffActions
                                                            requestId={
                                                                request.id
                                                            }
                                                        />

                                                    ) : (

                                                        <span className="text-xs text-gray-400">
                                                            No action
                                                        </span>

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