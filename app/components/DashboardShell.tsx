'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'

type DashboardShellProps = {
  children: ReactNode
  profileName?: string | null
  profilePictureUrl?: string | null
  canManageSettings?: boolean
}

const links = [
  { href: '/employees', label: 'Employees', icon: '▦' },
  { href: '/attendance', label: 'Attendance', icon: '◷' },
  { href: '/timeoff', label: 'Time Off', icon: '□' },
]

export default function DashboardShell({
  children,
  profileName,
  profilePictureUrl,
  canManageSettings = false,
}: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const isAttendancePage = pathname === '/attendance'
  const timeOffHref = canManageSettings ? '/admin/time-off' : '/time-off'
  const navigationLinks = isAttendancePage
    ? links.filter((link) => link.href === '/attendance')
    : links
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  async function handleLogout() {
    await supabase.auth.signOut()
    router.replace('/signin')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-[#fbf7f8] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#ead4db] bg-white lg:flex lg:flex-col">
        <div className="border-b border-[#f0e1e5] bg-[#fdf5f7] px-7 py-7">
          <Link href="/employees" className="text-xl font-bold tracking-tight text-[#581329]">
            Dayflow
          </Link>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[#a83255]">
            People operations
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-6" aria-label="Main navigation">
          <p className="px-3 pb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a83255]">
            Workspace
          </p>
          {navigationLinks.map((link) => (
            <NavLink
              key={link.href}
              href={link.href === '/timeoff' ? timeOffHref : link.href}
              label={link.label}
              icon={link.icon}
              active={isActive(link.href === '/timeoff' ? timeOffHref : link.href)}
            />
          ))}
          {canManageSettings && (
            <NavLink
              href="/settings/attendance"
              label="Attendance settings"
              icon="⚙"
              active={isActive('/settings')}
            />
          )}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <Link href="/profile" className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#fdf5f7]">
            {profilePictureUrl ? (
              <img src={profilePictureUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
            ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#711a36] text-sm font-semibold text-white">
                {profileName?.[0]?.toUpperCase() || 'U'}
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-[#581329]">{profileName || 'My profile'}</span>
              <span className="block text-xs text-[#a83255]">View profile</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-[#8d2344] hover:bg-[#f8e8ed] hover:text-[#581329]"
          >
            <span className="flex h-6 w-6 items-center justify-center text-base">↪</span>
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  )
}

function NavLink({
  href,
  label,
  icon,
  active,
}: {
  href: string
  label: string
  icon: string
  active: boolean
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
          active
          ? 'bg-[#711a36] text-white shadow-sm shadow-[#711a36]/20'
          : 'text-slate-500 hover:bg-[#f8e8ed] hover:text-[#581329]'
      }`}
    >
      <span className="flex h-6 w-6 items-center justify-center text-base">{icon}</span>
      {label}
    </Link>
  )
}
