import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ArrowLeftIcon, BookOpenIcon } from '@/components/icons'
import { renderContentToHtml } from '@/lib/content'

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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <a
          href="/notes"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
        >
          <ArrowLeftIcon className="h-4 w-4" /> All notes
        </a>

        <article className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]">
          <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-500/10 via-white to-teal-500/10 px-6 py-6 sm:px-10">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600">
              <BookOpenIcon className="h-4 w-4" /> Class Notes
              {lesson?.unit_label && <span className="normal-case tracking-normal text-slate-400">• {lesson.unit_label}</span>}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{lesson?.title}</h1>
          </div>
          <div
            className="lesson-content px-6 py-6 sm:px-10 sm:py-8"
            dangerouslySetInnerHTML={{ __html: renderContentToHtml(lesson?.content || 'No content yet.') }}
          />
        </article>

        <div className="mt-6 flex justify-center">
          <a
            href="/notes"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 font-bold text-white shadow-lg shadow-emerald-200 transition hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98]"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Back to all notes
          </a>
        </div>
      </main>
    </div>
  )
}
