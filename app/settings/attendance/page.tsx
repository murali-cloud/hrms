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
        <div className="min-h-screen bg-gray-50">

            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">

                    <div className="flex items-center gap-8">

                        <a
                            href="/employees"
                            className="text-xl font-bold text-gray-800"
                        >
                            Dayflow
                        </a>

                        <nav className="flex items-center gap-5 text-sm">

                            <a
                                href="/attendance"
                                className="text-gray-500 hover:text-gray-800"
                            >
                                Attendance
                            </a>

                            <span className="font-medium text-purple-600">
                                Attendance Settings
                            </span>

                        </nav>

                    </div>

                    <div className="text-sm text-gray-600">
                        {profile.full_name}
                    </div>

                </div>
            </header>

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