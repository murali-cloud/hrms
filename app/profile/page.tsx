import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function ProfilePage() {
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">My Profile</h1>
          <Link
            href="/profile/edit"
            className="text-sm bg-purple-600 text-white rounded px-4 py-2"
          >
            Edit Profile
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            {profile.profile_picture_url ? (
              <img
                src={profile.profile_picture_url}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl font-medium">
                {profile.full_name?.[0]}
              </div>
            )}
            <div>
              <h2 className="text-lg font-medium">{profile.full_name}</h2>
              <p className="text-sm text-gray-500">{profile.login_id}</p>
            </div>
          </div>

          <SectionTitle>Personal Details</SectionTitle>
          <DetailRow label="Email" value={profile.email} />
          <DetailRow label="Phone" value={profile.phone || '—'} />
          <DetailRow label="Address" value={profile.address || '—'} />
          <DetailRow label="Date of Birth" value={profile.date_of_birth || '—'} />

          <SectionTitle>Job Details</SectionTitle>
          <DetailRow label="Role" value={profile.role} />
          <DetailRow label="Department" value={profile.department || '—'} />
          <DetailRow label="Designation" value={profile.designation || '—'} />
          <DetailRow label="Date of Joining" value={profile.date_of_joining || '—'} />
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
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
        </div>

        <Link href="/dashboard" className="block text-center mt-6 text-sm text-gray-500">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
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