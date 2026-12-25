import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = user.email === 'revanthcherri@gmail.com'

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Study Hub</h1>
          <div className="text-sm text-gray-600">{user.email}</div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <a
            href="/notes"
            className="p-6 bg-white rounded-xl shadow border border-gray-200 hover:shadow-md transition"
          >
            <h2 className="text-xl font-bold mb-2">📖 Class Notes</h2>
            <p className="text-gray-600">Read lessons chapter by chapter</p>
          </a>
          <a
            href="/tests"
            className="p-6 bg-white rounded-xl shadow border border-gray-200 hover:shadow-md transition"
          >
            <h2 className="text-xl font-bold mb-2">📝 Mock Test</h2>
            <p className="text-gray-600">Take tests and check your score</p>
          </a>
        </div>

        {admin && (
          <div className="border-t pt-4 mt-8 text-xs text-gray-500">
            Admin panel: <a href="/admin" className="text-blue-600 hover:underline">/admin</a> (direct link only)
          </div>
        )}
      </div>
    </div>
  )
}
