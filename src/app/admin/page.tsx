import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { unstable_noStore } from 'next/cache'

export const revalidate = 0

export default async function Admin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== 'revanthcherri@gmail.com') {
    redirect('/login')
  }

  const { data: profiles } = await supabase.from('profiles').select('*')
  const { data: attempts } = await supabase
    .from('test_attempts')
    .select('user_id, test_id, score, total_questions, completed_at')
  const { data: visits } = await supabase.from('lesson_visits').select('*')

  // Aggregate revisit count per user
  const visitCounts: Record<string, number> = {}
  visits?.forEach((v) => {
    visitCounts[v.user_id] = (visitCounts[v.user_id] || 0) + 1
  })

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Panel (Hidden)</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-4 rounded border border-gray-200 shadow">
          <div className="text-2xl font-bold">{profiles?.length || 0}</div>
          <div className="text-sm text-gray-500">Students</div>
        </div>
        <div className="bg-white p-4 rounded border border-gray-200 shadow">
          <div className="text-2xl font-bold">{attempts?.length || 0}</div>
          <div className="text-sm text-gray-500">Test attempts</div>
        </div>
        <div className="bg-white p-4 rounded border border-gray-200 shadow">
          <div className="text-2xl font-bold">{visits?.length || 0}</div>
          <div className="text-sm text-gray-500">Lesson revisits</div>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-4">Student Scores & Revisits</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="pb-2">Email</th>
              <th className="pb-2">Tests taken</th>
              <th className="pb-2">Best score</th>
              <th className="pb-2">Lesson revisits</th>
            </tr>
          </thead>
          <tbody>
            {(profiles || []).map((p: any) => {
              const userAttempts =
                attempts?.filter((a: any) => a.user_id === p.id) || []
              const best =
                userAttempts.length > 0
                  ? Math.max(...userAttempts.map((a: any) => a.score))
                  : 0
              return (
                <tr key={p.id} className="border-b border-gray-100">
                  <td className="py-2">{p.email}</td>
                  <td className="py-2">{userAttempts.length}</td>
                  <td className="py-2">{best}</td>
                  <td className="py-2">{visitCounts[p.id] || 0}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
