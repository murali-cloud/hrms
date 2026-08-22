import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AttendanceClient from './AttendanceClient'

export default async function AttendancePage() {
    const supabase = await createClient()

    // Check login
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/signin')
    }

    // Get employee profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', user.id)
        .single()

    if (!profile) {
        redirect('/signin')
    }

    // Get admin-configured office timing
    const { data: officeSettings } = await supabase
        .from('office_settings')
        .select(
            'office_start_time, office_end_time, timezone'
        )
        .single()

    const officeStartTime =
        officeSettings?.office_start_time ?? '09:00:00'

    const officeEndTime =
        officeSettings?.office_end_time ?? '18:00:00'

    const timezone =
        officeSettings?.timezone ?? 'Asia/Kolkata'

    // IMPORTANT:
    // Only get the logged-in employee's attendance.
    //
    // There is NO team/admin attendance query here.
    const { data: attendance } = await supabase
        .from('attendance')
        .select('*')
        .eq('employee_id', user.id)
        .order('date', {
            ascending: false,
        })

    const displayAttendance = attendance?.length
        ? attendance
        : [{
            id: 'mock-attendance-1',
            employee_id: user.id,
            date: new Date().toLocaleDateString('en-CA', { timeZone: timezone }),
            check_in: '2026-08-22T09:05:00+05:30',
            check_out: '2026-08-22T18:00:00+05:30',
            status: 'present',
        }]

    return (
        <AttendanceClient
            attendance={displayAttendance}
            officeStartTime={officeStartTime}
            officeEndTime={officeEndTime}
            timezone={timezone}
        />
    )
}