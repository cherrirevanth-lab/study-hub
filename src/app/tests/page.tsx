import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Tests() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tests } = await supabase.from('tests').select('*')

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Mock Tests</h1>
      {!tests || tests.length === 0 ? (
        <p className="text-gray-600">No tests available yet.</p>
      ) : (
        <div className="space-y-3">
          {tests.map((t) => (
            <div
              key={t.id}
              className="p-4 bg-white rounded border border-gray-200 shadow-sm flex justify-between"
            >
              <div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-sm text-gray-500">
                  {t.subject}
                </div>
              </div>
              <a href={`/tests/${t.id}`} className="text-blue-600 hover:underline">
                Start →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
