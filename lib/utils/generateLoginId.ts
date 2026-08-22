import { createAdminClient } from '@/lib/supabase/admin'

export async function generateLoginId(
  firstName: string,
  lastName: string,
  joinYear: number
) {
  const prefix =
    'OI' +
    firstName.slice(0, 2).toUpperCase() +
    lastName.slice(0, 2).toUpperCase()

  const supabase = createAdminClient()

  // Count how many employees already joined in this year
  const { count } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('join_year', joinYear)

  const serial = String((count ?? 0) + 1).padStart(4, '0')

  return `${prefix}${joinYear}${serial}`
}