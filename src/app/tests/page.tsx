import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ArrowLeftIcon, ArrowRightIcon, ClipboardCheckIcon } from '@/components/icons'
import ShareFooter from '@/components/ShareFooter'

export default async function Tests() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tests } = await supabase.from('tests').select('*')

  const groups: { unit: string; items: any[] }[] = []
  for (const t of tests || []) {
    const unit = t.unit_label || 'General'
    let g = groups.find((x) => x.unit === unit)
    if (!g) {
      g = { unit, items: [] }
      groups.push(g)
    }
    g.items.push(t)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <a
          href="/home"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Home
        </a>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">Mock Tests</h1>
        <p className="mt-1 text-slate-500">Pick a test, answer every question, and see your score with explanations at the end. Switching apps resets the test to Question 1.</p>

        {!tests || tests.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
            <ClipboardCheckIcon className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700">No tests available yet.</p>
            <p className="text-sm text-slate-500">Check back soon — mock tests are on the way.</p>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.unit} className="mt-8">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900">{g.unit}</h2>
                <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700 ring-1 ring-violet-100">
                  {g.items.length} test{g.items.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="mt-3 space-y-3">
                {g.items.map((t) => (
                  <a
                    key={t.id}
                    href={`/tests/${t.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_12px_30px_-10px_rgba(124,58,237,0.35)] sm:p-5"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                      <ClipboardCheckIcon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-snug text-slate-900">{t.title}</span>
                      {t.subject && (
                        <span className="mt-1.5 inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">{t.subject}</span>
                      )}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition group-hover:from-violet-500 group-hover:to-indigo-500">
                      Start <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          ))
        )}

        <ShareFooter />
      </main>
    </div>
  )
}
