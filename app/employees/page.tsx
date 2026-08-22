import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import AvatarMenu from './avatar-menu'
import CheckInOutWidget from './check-in-out-widget'

export default async function EmployeesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/signin')

  const { data: me } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (me?.must_change_password) redirect('/change-password')

  const isAdminOrHr = me?.role === 'admin' || me?.role === 'hr'

  const { data: employees } = await supabase
    .from('profiles')
    .select('id, full_name, profile_picture_url')
    .order('full_name')
    .eq('role', 'employee')

  const today = new Date().toISOString().split('T')[0]
  const { data: todaysAttendance } = await supabase
    .from('attendance')
    .select('employee_id, status')
    .eq('date', today)

  const statusMap = new Map(
    (todaysAttendance || []).map((a) => [a.employee_id, a.status])
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <div className="bg-white border-b px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-gray-700">Dayflow</span>
          <nav className="flex gap-4 text-sm">
            <span className="font-medium text-purple-600">Employees</span>
            <Link href="/attendance" className="text-gray-500 hover:text-gray-800">
              Attendance
            </Link>
            <Link href="/timeoff" className="text-gray-500 hover:text-gray-800">
              Time Off
            </Link>
          </nav>
        </div>
        <AvatarMenu profilePictureUrl={me?.profile_picture_url} />
      </div>

      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-4">
          {isAdminOrHr && (
            <Link
              href="/employees/add"
              className="bg-purple-600 text-white text-sm rounded px-4 py-2"
            >
              + New
            </Link>
          )}
          <CheckInOutWidget />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {employees?.map((emp) => {
            const status = statusMap.get(emp.id) || 'absent'
            return (
              <Link
                key={emp.id}
                href={`/employees/${emp.id}`}
                className="relative bg-white rounded-lg shadow-sm border border-gray-100 p-4 hover:shadow-md transition text-center"
              >
                <StatusDot status={status} />
                {emp.profile_picture_url ? (
                  <img
                    src={emp.profile_picture_url}
                    alt={emp.full_name}
                    className="w-16 h-16 rounded object-cover mx-auto mb-2"
                  />
                ) : (
                  <div className="w-16 h-16 rounded bg-gray-100 flex items-center justify-center mx-auto mb-2 text-gray-400 text-xl">
                    {emp.full_name?.[0]}
                  </div>
                )}
                <p className="text-sm font-medium">{emp.full_name}</p>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StatusDot({ status }: { status: string }) {
  const color =
    status === 'present' || status === 'half_day'
      ? 'bg-green-500'
      : status === 'leave'
      ? 'bg-blue-400'
      : 'bg-yellow-400'

  return (
    <span
      className={`absolute top-2 right-2 w-3 h-3 rounded-full ${color}`}
      title={status}
    />
  )
}