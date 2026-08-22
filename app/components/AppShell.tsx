'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import DashboardShell from './DashboardShell'

type Profile = {
  full_name: string | null
  profile_picture_url: string | null
  role: string | null
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [profile, setProfile] = useState<Profile | null>(null)
  const isPublicPage = pathname === '/signin' || pathname === '/change-password'

  useEffect(() => {
    if (isPublicPage) return

    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('full_name, profile_picture_url, role')
        .eq('id', user.id)
        .single()
      setProfile(data)
    })
  }, [isPublicPage])

  if (isPublicPage) return children

  return (
    <DashboardShell
      profileName={profile?.full_name}
      profilePictureUrl={profile?.profile_picture_url}
      canManageSettings={profile?.role === 'admin' || profile?.role === 'hr'}
    >
      {children}
    </DashboardShell>
  )
}
