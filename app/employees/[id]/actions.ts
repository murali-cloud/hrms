'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function updateEmployeeByAdmin(employeeId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Confirm requester is admin/hr
  const { data: requester } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!requester || !['admin', 'hr'].includes(requester.role)) {
    return { error: 'Not authorized' }
  }

  const updates = {
    full_name: formData.get('full_name') as string,
    phone: formData.get('phone') as string,
    address: formData.get('address') as string,
    date_of_birth: (formData.get('date_of_birth') as string) || null,
    department: formData.get('department') as string,
    designation: formData.get('designation') as string,
    date_of_joining: (formData.get('date_of_joining') as string) || null,
    role: formData.get('role') as string,
  }

  // Use admin client since admin needs to edit rows that aren't their own (RLS would otherwise block this)
  const admin = createAdminClient()
  const { error } = await admin
    .from('profiles')
    .update(updates)
    .eq('id', employeeId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/employees/${employeeId}`)
  revalidatePath('/employees')
  return { success: true }
}