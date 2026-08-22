import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AttendanceSettingsForm from './AttendanceSettingsForm'

export default async function AttendanceSettingsPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    // Not logged in
    if (!user) {
        redirect('/signin')
    }

    // Get current user's role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', user.id)
        .single()

    // Only admin and HR can access this page
    if (
        !profile ||
        (profile.role !== 'admin' && profile.role !== 'hr')
    ) {
        redirect('/attendance')
    }

    // Get current office settings
    const { data: settings } = await supabase
        .from('office_settings')
        .select(`
            id,
            office_start_time,
            office_end_time,
            timezone
        `)
        .single()

    return (
        <div>

            {/* Main */}
            <main className="max-w-3xl mx-auto p-6">

                <div className="mb-6">

                    <h1 className="text-2xl font-semibold text-gray-900">
                        Attendance Settings
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Configure the standard office working hours.
                    </p>

                </div>

                <AttendanceSettingsForm
                    settings={settings}
                />

            </main>
        </div>

    )
}