import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Lesson({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Track revisit
  await supabase.from('lesson_visits').insert({
    user_id: user.id,
    lesson_id: id,
  })

  const { data: lesson } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', id)
    .single()

  return (
    <div className="max-w-2xl mx-auto p-6">
      <nav className="mb-6">
        <a href="/notes" className="text-blue-600 hover:underline">
          ← Back to notes
        </a>
      </nav>
      <h1 className="text-2xl font-bold mb-4">{lesson?.title}</h1>
      <div
        className="bg-white p-6 rounded border border-gray-200 shadow-sm min-h-[400px] prose prose-lg"
        dangerouslySetInnerHTML={{ __html: lesson?.content || '' }}
      />
    </div>
  )
}
