import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { unstable_noStore } from 'next/cache'
import {
  ChartIcon,
  ClipboardCheckIcon,
  GraduationCapIcon,
  RepeatIcon,
  UsersIcon,
} from '@/components/icons'

export const revalidate = 0

export default async function Admin() {
  unstable_noStore()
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

  const stats = [
    {
      label: 'Students',
      value: profiles?.length || 0,
      icon: <UsersIcon className="h-6 w-6" />,
      box: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Test attempts',
      value: attempts?.length || 0,
      icon: <ClipboardCheckIcon className="h-6 w-6" />,
      box: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Lesson revisits',
      value: visits?.length || 0,
      icon: <RepeatIcon className="h-6 w-6" />,
      box: 'bg-emerald-50 text-emerald-600',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50">
      <header className="border-b border-slate-200/70 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
              <ChartIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-extrabold tracking-tight">Admin Panel</p>
              <p className="text-xs text-slate-400">Hidden page — direct link only</p>
            </div>
          </div>
          <span className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 sm:inline-flex">
            <GraduationCapIcon className="h-4 w-4" /> {user.email}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.12)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-extrabold tracking-tight text-slate-900">{s.value}</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-500">{s.label}</p>
                </div>
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${s.box}`}>{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-8 text-xl font-extrabold tracking-tight text-slate-900">Student Scores &amp; Revisits</h2>
        <div className="mt-3 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Tests taken</th>
                  <th className="px-5 py-3.5">Best score</th>
                  <th className="px-5 py-3.5">Lesson revisits</th>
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
                    <tr key={p.id} className="border-b border-slate-100 transition hover:bg-indigo-50/50">
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{p.email}</td>
                      <td className="px-5 py-3.5 text-slate-600">{userAttempts.length}</td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700 ring-1 ring-violet-100">
                          {best}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">
                          {visitCounts[p.id] || 0}
                        </span>
                      </td>
                    </tr>
                  )
                })}
                {(!profiles || profiles.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">
                      No students yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
