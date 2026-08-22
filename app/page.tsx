import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/signin')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('must_change_password')
    .eq('id', user!.id)
    .single()

  if (profile?.must_change_password) {
    redirect('/change-password')
  }

  redirect('/employees')
}