import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Notes() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: lessons } = await supabase
    .from('lessons')
    .select('*')
    .order('order_index')

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Class Notes</h1>
      {!lessons || lessons.length === 0 ? (
        <p className="text-gray-600">No lessons available yet.</p>
      ) : (
        <div className="space-y-3">
          {lessons.map((l) => (
            <div
              key={l.id}
              className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm"
            >
              <div>
                <div className="font-semibold">{l.title}</div>
                <div className="text-sm text-gray-500">
                  {l.branch} • Sem {l.semester}
                </div>
              </div>
              <a
                href={`/notes/${l.id}`}
                className="text-blue-600 hover:underline"
              >
                Open →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
