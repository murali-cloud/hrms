import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import EditEmployeeForm from './edit-form'

export default async function AdminEditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/signin')

  const { data: requester } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!requester || !['admin', 'hr'].includes(requester.role)) {
    redirect('/dashboard')
  }

  const { data: employee } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()

  if (!employee) notFound()

  return <EditEmployeeForm employee={employee} />
}