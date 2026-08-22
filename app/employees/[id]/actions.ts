'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function updateEmployeeByAdmin(
  employeeId: string,
  formData: FormData
) {
  const supabase = await createClient()

  // --------------------------------------------------
  // 1. Get currently logged-in user
  // --------------------------------------------------

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      error: 'Not authenticated',
    }
  }

  // --------------------------------------------------
  // 2. Check whether requester is Admin / HR
  // --------------------------------------------------

  const { data: requester, error: requesterError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (requesterError || !requester) {
    return {
      error: 'Unable to verify your permissions',
    }
  }

  if (!['admin', 'hr'].includes(requester.role)) {
    return {
      error: 'Not authorized',
    }
  }

  // --------------------------------------------------
  // 3. Read employee form values
  // --------------------------------------------------

  const fullName = String(formData.get('full_name') || '').trim()
  const email = String(formData.get('email') || '').trim()
  const phone = String(formData.get('phone') || '').trim()

  const employeeIdValue = String(
    formData.get('employee_id') || ''
  ).trim()

  const loginId = String(
    formData.get('login_id') || ''
  ).trim()

  const role = String(
    formData.get('role') || ''
  ).trim()

  const status = String(
    formData.get('status') || ''
  ).trim()

  const joiningYearValue = String(
    formData.get('joining_year') || ''
  ).trim()

  const mustChangePasswordValue =
    formData.get('must_change_password')

  // --------------------------------------------------
  // 4. Basic validation
  // --------------------------------------------------

  if (!fullName) {
    return {
      error: 'Full name is required',
    }
  }

  if (!email) {
    return {
      error: 'Email is required',
    }
  }

  if (!role) {
    return {
      error: 'Role is required',
    }
  }

  if (!status) {
    return {
      error: 'Status is required',
    }
  }

  // --------------------------------------------------
  // 5. Convert joining year
  // --------------------------------------------------

  let joiningYear: number | null = null

  if (joiningYearValue) {
    const parsedYear = Number(joiningYearValue)

    if (!Number.isInteger(parsedYear)) {
      return {
        error: 'Joining year must be a valid year',
      }
    }

    joiningYear = parsedYear
  }

  // --------------------------------------------------
  // 6. Convert password-change requirement
  // --------------------------------------------------

  const mustChangePassword =
    mustChangePasswordValue === 'true' ||
    mustChangePasswordValue === 'on' ||
    mustChangePasswordValue === '1'

  // --------------------------------------------------
  // 7. Create update object
  // --------------------------------------------------

  const updates = {
    full_name: fullName,
    email,
    phone: phone || null,
    employee_id: employeeIdValue || null,
    login_id: loginId || null,
    role,
    status,
    joining_year: joiningYear,
    must_change_password: mustChangePassword,
  }

  // --------------------------------------------------
  // 8. Use Admin client
  // --------------------------------------------------

  const admin = createAdminClient()

  const { error: updateError } = await admin
    .from('profiles')
    .update(updates)
    .eq('id', employeeId)

  if (updateError) {
    console.error(
      'Employee update error:',
      updateError
    )

    return {
      error: updateError.message,
    }
  }

  // --------------------------------------------------
  // 9. Revalidate employee pages
  // --------------------------------------------------

  revalidatePath(`/employees/${employeeId}`)
  revalidatePath(`/employees/${employeeId}/edit`)
  revalidatePath('/employees')

  return {
    success: true,
  }
}