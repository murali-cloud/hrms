import { redirect } from 'next/navigation'
import Link from 'next/link'

import { createClient } from '@/lib/supabase/server'

type Props = {
  params: Promise<{
    id: string
  }>
  searchParams: Promise<{
    tab?: string
  }>
}
export default async function EmployeeProfilePage({
  params,
  searchParams,
}: Props) {
  const { id } = await params
  const { tab } = await searchParams
  const activeTab = ['personal', 'salary', 'attendance', 'security'].includes(tab || '')
    ? tab
    : 'personal'

  const supabase = await createClient()

  // Current logged-in user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/signin')
  }

  // Check admin
  const { data: admin } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!admin || !['admin', 'hr'].includes(admin.role)) {
    redirect('/profile')
  }

  // Employee
  const { data: employeeData, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()

  const employee = employeeData || (id.startsWith('mock-') ? {
    id,
    employee_id: 'EMP-2026-001',
    login_id: 'olivia.martin',
    full_name: 'Olivia Martin',
    email: 'olivia.martin@example.com',
    phone: '+91 98765 43210',
    role: 'employee',
    status: 'active',
    joining_year: 2024,
    must_change_password: false,
  } : null)

  if (error || !employee) {
    return (
      <div className="p-8">
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="text-xl font-semibold">
            Employee not found
          </h2>

          <Link
            href="/employees"
            className="mt-4 inline-block text-blue-600"
          >
            ← Back to Employees
          </Link>
        </div>
      </div>
    )
  }

  // These values are intentionally frontend-only. They are display data for
  // the employee profile and are not saved to or loaded from the database.
  const salary = {
    monthly_salary: 50000,
    yearly_salary: 600000,
    hra: 10000,
    transport_allowance: 3000,
    medical_allowance: 2000,
    food_allowance: 2500,
    other_allowance: 0,
    pf_employee: 6000,
    pf_employer: 6000,
    professional_tax: 200,
    tds: 2500,
    other_deduction: 0,
    working_days_per_week: 5,
    working_hours_per_day: 8,
    effective_from: new Date().toISOString().split('T')[0],
  }

  const attendance = [
    { id: 'local-1', date: '2026-08-21', check_in: '09:05', check_out: '18:00', status: 'present' },
    { id: 'local-2', date: '2026-08-20', check_in: '09:20', check_out: '18:10', status: 'late' },
    { id: 'local-3', date: '2026-08-19', check_in: '09:00', check_out: '17:55', status: 'present' },
  ]

  const presentDays =
    attendance?.filter(
      (item) => item.status === 'present'
    ).length || 0

  const absentDays =
    attendance?.filter(
      (item) => item.status === 'absent'
    ).length || 0

  const lateDays =
    attendance?.filter(
      (item) => item.status === 'late'
    ).length || 0

  const allowances =
    Number(salary?.hra || 0) +
    Number(salary?.transport_allowance || 0) +
    Number(salary?.medical_allowance || 0) +
    Number(salary?.food_allowance || 0) +
    Number(salary?.other_allowance || 0)

  const deductions =
    Number(salary?.pf_employee || 0) +
    Number(salary?.professional_tax || 0) +
    Number(salary?.tds || 0) +
    Number(salary?.other_deduction || 0)

  const grossSalary =
    Number(salary?.monthly_salary || 0) + allowances

  const netSalary = grossSalary - deductions

  return (
    <main className="p-4 md:p-8">

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <Link
            href="/employees"
            className="mb-2 inline-block text-sm text-gray-500 hover:text-gray-900"
          >
            ← Employees
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Employee Profile
          </h1>

          <p className="text-sm text-gray-500">
            Admin employee details and salary information
          </p>
        </div>

        <Link
          href={`/employees/${id}/edit`}
          className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          Edit Employee
        </Link>

      </div>

      {/* Profile Header */}
      <section className="rounded-2xl border bg-white p-6 shadow-sm">

        <div className="flex flex-col gap-6 md:flex-row md:items-center">

          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-pink-100 text-3xl font-semibold text-gray-700">
            {employee.full_name?.charAt(0)?.toUpperCase()}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold">
                {employee.full_name}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  employee.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {employee.status}
              </span>
            </div>

            <p className="mt-1 text-gray-500">
              Employee ID: {employee.employee_id || employee.login_id}
            </p>

            <p className="text-gray-500">
              {employee.email}
            </p>
          </div>

        </div>

      </section>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto border-b">
        <Link
          href={`/employees/${id}?tab=personal`}
          className={`px-4 py-3 text-sm font-medium ${activeTab === 'personal' ? 'border-b-2 border-black' : 'text-gray-500'}`}
        >
          Personal Info
        </Link>

        <Link
          href={`/employees/${id}?tab=salary`}
          className={`px-4 py-3 text-sm font-medium ${activeTab === 'salary' ? 'border-b-2 border-black' : 'text-gray-500'}`}
        >
          Salary Info
        </Link>

        <Link
          href={`/employees/${id}?tab=attendance`}
          className={`px-4 py-3 text-sm font-medium ${activeTab === 'attendance' ? 'border-b-2 border-black' : 'text-gray-500'}`}
        >
          Attendance
        </Link>

        <Link
          href={`/employees/${id}?tab=security`}
          className={`px-4 py-3 text-sm font-medium ${activeTab === 'security' ? 'border-b-2 border-black' : 'text-gray-500'}`}
        >
          Security
        </Link>
      </div>

      {/* Personal Information */}
      {activeTab === 'personal' && <section
        id="personal"
        className="mt-6 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-semibold">
          Personal Information
        </h3>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          <Info
            label="Full Name"
            value={employee.full_name}
          />

          <Info
            label="Employee ID"
            value={
              employee.employee_id ||
              employee.login_id
            }
          />

          <Info
            label="Email"
            value={employee.email}
          />

          <Info
            label="Phone"
            value={employee.phone || 'Not provided'}
          />

          <Info
            label="Role"
            value={employee.role}
          />

          <Info
            label="Joining Year"
            value={
              employee.joining_year?.toString() ||
              'Not provided'
            }
          />

          <Info
            label="Employment Status"
            value={employee.status}
          />

        </div>
      </section>}

      {/* Salary */}
      {activeTab === 'salary' && <section
        id="salary"
        className="mt-6 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              Salary Information
            </h3>

            <p className="text-sm text-gray-500">
              Confidential — visible only to Admin / HR
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">

          <SalaryCard
            label="Monthly Salary"
            value={salary?.monthly_salary}
          />

          <SalaryCard
            label="Yearly Salary"
            value={salary?.yearly_salary}
          />

          <SalaryCard
            label="Gross Monthly"
            value={grossSalary}
          />

          <SalaryCard
            label="Total Allowances"
            value={allowances}
          />

          <SalaryCard
            label="Total Deductions"
            value={deductions}
          />

          <SalaryCard
            label="Net Monthly Salary"
            value={netSalary}
          />

        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">

          <div>
            <h4 className="font-medium">
              Allowances
            </h4>

            <div className="mt-4 space-y-3">
              <MoneyRow label="HRA" value={salary?.hra} />
              <MoneyRow label="Transport" value={salary?.transport_allowance} />
              <MoneyRow label="Medical" value={salary?.medical_allowance} />
              <MoneyRow label="Food" value={salary?.food_allowance} />
              <MoneyRow label="Other" value={salary?.other_allowance} />
            </div>
          </div>

          <div>
            <h4 className="font-medium">
              Deductions
            </h4>

            <div className="mt-4 space-y-3">
              <MoneyRow label="Employee PF" value={salary?.pf_employee} />
              <MoneyRow label="Professional Tax" value={salary?.professional_tax} />
              <MoneyRow label="TDS" value={salary?.tds} />
              <MoneyRow label="Other" value={salary?.other_deduction} />
            </div>
          </div>

        </div>

      </section>}

      {/* Attendance */}
      {activeTab === 'attendance' && <section
        id="attendance"
        className="mt-6 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-semibold">
          Attendance Summary
        </h3>

        <div className="mt-5 grid gap-4 md:grid-cols-3">

          <Stat
            label="Present"
            value={presentDays}
          />

          <Stat
            label="Absent"
            value={absentDays}
          />

          <Stat
            label="Late"
            value={lateDays}
          />

        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">Check Out</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {attendance?.map((record) => (
                <tr
                  key={record.id}
                  className="border-b"
                >
                  <td className="px-4 py-3">
                    {record.date}
                  </td>

                  <td className="px-4 py-3">
                    {record.check_in || '-'}
                  </td>

                  <td className="px-4 py-3">
                    {record.check_out || '-'}
                  </td>

                  <td className="px-4 py-3">
                    {record.status}
                  </td>
                </tr>
              ))}

              {!attendance?.length && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>}

      {/* Security */}
      {activeTab === 'security' && <section
        id="security"
        className="mt-6 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-semibold">
          Security
        </h3>

        <div className="mt-5 grid gap-6 md:grid-cols-2">

          <Info
            label="Password Change Required"
            value={
              employee.must_change_password
                ? 'Yes'
                : 'No'
            }
          />

          <Info
            label="Account Status"
            value={employee.status}
          />

        </div>
      </section>}

    </main>
  )
}
/* Components */

function Info({
  label,
  value,
}: {
  label: string
  value: string | number | null
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 font-medium text-gray-900">
        {value || '-'}
      </p>
    </div>
  )
}

function SalaryCard({
  label,
  value,
}: {
  label: string
  value: number | string | null | undefined
}) {
  return (
    <div className="rounded-xl border bg-gray-50 p-5">
      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p className="mt-2 text-xl font-bold">
        ₹{Number(value || 0).toLocaleString('en-IN')}
      </p>
    </div>
  )
}

function MoneyRow({
  label,
  value,
}: {
  label: string
  value: number | string | null | undefined
}) {
  return (
    <div className="flex justify-between border-b pb-2 text-sm">
      <span className="text-gray-500">
        {label}
      </span>

      <span className="font-medium">
        ₹{Number(value || 0).toLocaleString('en-IN')}
      </span>
    </div>
  )
}

function Stat({
  label,
  value,
}: {
  label: string
  value: number
}) {
  return (
    <div className="rounded-xl border p-5">
      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold">
        {value}
      </p>
    </div>
  )
}
