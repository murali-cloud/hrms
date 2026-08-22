import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

type ProfilePageProps = {
  searchParams: Promise<{ tab?: string }>
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const { tab } = await searchParams
  const activeTab = ['personal', 'salary', 'attendance', 'security'].includes(tab || '')
    ? tab
    : 'personal'
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/signin')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()

  const { data: documents } = await supabase
    .from('documents')
    .select('*')
    .eq('employee_id', user!.id)
    .order('uploaded_at', { ascending: false })

  if (!profile) {
    redirect('/employees')
  }

  const salary = {
    monthly: 50000,
    yearly: 600000,
    hra: 10000,
    transport: 3000,
    medical: 2000,
    pf: 6000,
    tax: 2500,
  }
  const totalAllowances = salary.hra + salary.transport + salary.medical
  const totalDeductions = salary.pf + salary.tax
  const netSalary = salary.monthly + totalAllowances - totalDeductions
  const attendance = [
    { date: '2026-08-21', checkIn: '09:05 AM', checkOut: '06:00 PM', status: 'Present' },
    { date: '2026-08-20', checkIn: '09:20 AM', checkOut: '06:10 PM', status: 'Late' },
    { date: '2026-08-19', checkIn: '09:00 AM', checkOut: '05:55 PM', status: 'Present' },
  ]

  return (
    <main className="p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
            <p className="mt-1 text-sm text-gray-500">Personal details, salary information, and attendance</p>
          </div>
          <Link
            href="/profile/edit"
            className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Edit Profile
          </Link>
        </div>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            {profile.profile_picture_url ? (
              <img
                src={profile.profile_picture_url}
                alt="Profile"
                className="h-24 w-24 rounded-full border object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-pink-100 text-3xl font-semibold text-gray-700">
                {profile.full_name?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-bold">{profile.full_name}</h2>
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                  {profile.status || 'active'}
                </span>
              </div>
              <p className="mt-1 text-gray-500">Employee ID: {profile.employee_id || profile.login_id}</p>
              <p className="text-gray-500">{profile.email}</p>
            </div>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto border-b">
            <ProfileTab href="personal" active={activeTab === 'personal'}>Personal Info</ProfileTab>
            <ProfileTab href="salary" active={activeTab === 'salary'}>Salary Info</ProfileTab>
            <ProfileTab href="attendance" active={activeTab === 'attendance'}>Attendance</ProfileTab>
            <ProfileTab href="security" active={activeTab === 'security'}>Security</ProfileTab>
          </div>

          {activeTab === 'personal' && <>
          <div className="mt-6 rounded-2xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Personal Information</h3>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Info label="Email" value={profile.email} />
          <Info label="Phone" value={profile.phone || 'Not provided'} />
          <Info label="Address" value={profile.address || 'Not provided'} />
          <Info label="Date of Birth" value={profile.date_of_birth || 'Not provided'} />

          <Info label="Role" value={profile.role} />
          <Info label="Department" value={profile.department || 'Not provided'} />
          <Info label="Designation" value={profile.designation || 'Not provided'} />
          <Info label="Date of Joining" value={profile.date_of_joining || 'Not provided'} />
          </div>
          </div>
          </>}

          {activeTab === 'salary' && <>
            <SectionTitle>Salary Information</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <SalaryRow label="Monthly Salary" value={salary.monthly} />
              <SalaryRow label="Yearly Salary" value={salary.yearly} />
              <SalaryRow label="Total Allowances" value={totalAllowances} />
              <SalaryRow label="Total Deductions" value={totalDeductions} />
              <SalaryRow label="Net Monthly Salary" value={netSalary} />
            </div>
            <SectionTitle>Allowances and Deductions</SectionTitle>
            <DetailRow label="HRA" value={`₹${salary.hra.toLocaleString('en-IN')}`} />
            <DetailRow label="Transport Allowance" value={`₹${salary.transport.toLocaleString('en-IN')}`} />
            <DetailRow label="Medical Allowance" value={`₹${salary.medical.toLocaleString('en-IN')}`} />
            <DetailRow label="Employee PF" value={`₹${salary.pf.toLocaleString('en-IN')}`} />
            <DetailRow label="Tax" value={`₹${salary.tax.toLocaleString('en-IN')}`} />
          </>}

          {activeTab === 'attendance' && <>
            <SectionTitle>Attendance Summary</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-3">
              <SummaryCard label="Present" value="2" />
              <SummaryCard label="Late" value="1" />
              <SummaryCard label="Absent" value="0" />
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-gray-500">
                  <tr><th className="px-3 py-3">Date</th><th className="px-3 py-3">Check In</th><th className="px-3 py-3">Check Out</th><th className="px-3 py-3">Status</th></tr>
                </thead>
                <tbody>{attendance.map((record) => <tr key={record.date} className="border-b"><td className="px-3 py-3">{record.date}</td><td className="px-3 py-3">{record.checkIn}</td><td className="px-3 py-3">{record.checkOut}</td><td className="px-3 py-3">{record.status}</td></tr>)}</tbody>
              </table>
            </div>
          </>}

          {activeTab === 'security' && <>
            <SectionTitle>Security</SectionTitle>
            <DetailRow label="Login ID" value={profile.login_id} />
            <DetailRow label="Password Change Required" value={profile.must_change_password ? 'Yes' : 'No'} />
            <DetailRow label="Account Status" value={profile.status || 'Active'} />
          </>}
        </section>

        {activeTab === 'personal' && <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
          <SectionTitle>Documents</SectionTitle>
          {documents && documents.length > 0 ? (
            <ul className="space-y-2">
              {documents.map((doc) => (
                <li key={doc.id} className="flex justify-between text-sm">
                  <span>{doc.document_type}</span>
                 <a 
                    href={doc.file_url}
                    target="_blank"
                    className="text-purple-600 underline"
                  >
                    View
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No documents uploaded yet.</p>
          )}
        </div>}

        <Link href="/employees" className="mt-6 block text-center text-sm text-gray-500">
          ← Back to Dashboard
        </Link>
      </div>
    </main>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mt-4 mb-2 first:mt-0">
      {children}
    </h3>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-gray-50 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function ProfileTab({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={`/profile?tab=${href}`}
      className={`whitespace-nowrap px-3 py-3 text-sm font-medium ${active ? 'border-b-2 border-black text-gray-900' : 'text-gray-500'}`}
    >
      {children}
    </Link>
  )
}

function SalaryRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-gray-50 p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-semibold">₹{value.toLocaleString('en-IN')}</p>
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-gray-50 p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  )
}

function Info({
  label,
  value,
}: {
  label: string
  value: string | number | null
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-1 font-medium text-gray-900">{value || '-'}</p>
    </div>
  )
}