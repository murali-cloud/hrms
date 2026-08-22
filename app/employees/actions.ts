'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateLoginId } from '@/lib/utils/generateLoginId'
import { generateTempPassword } from '@/lib/utils/generatePassword'

export async function addEmployee(formData: FormData) {
  // Step 1: confirm the person calling this is logged in
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Step 2: confirm they're an admin or hr, not a regular employee
  const { data: requester, error: requesterError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!requester || !['admin', 'hr'].includes(requester.role)) {
    return { error: 'Not authorized to add employees' }
  }

  // Step 3: pull form fields
  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const email = formData.get('email') as string
  const role = formData.get('role') as 'employee' | 'hr'

  if (!firstName || !lastName || !email || !role) {
    return { error: 'All fields are required' }
  }

  const joinYear = new Date().getFullYear()

  // Step 4: generate Login ID + temp password
  const loginId = await generateLoginId(firstName, lastName, joinYear)
  const tempPassword = generateTempPassword()

  // Step 5: create the actual auth user (needs the privileged admin client)
  const admin = createAdminClient()
  const { data: newUser, error: createError } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
  })

  if (createError || !newUser.user) {
    return { error: createError?.message || 'Failed to create user' }
  }

  // Step 6: insert their profile row
  const { error: profileError } = await admin.from('profiles').insert({
    id: newUser.user.id,
    login_id: loginId,
    email,
    full_name: `${firstName} ${lastName}`,
    role,
    join_year: joinYear,
    must_change_password: true,
  })

  if (profileError) {
    return { error: profileError.message }
  }

  // Step 7: return the credentials so HR can share them with the employee
  return { success: true, loginId, tempPassword }
}