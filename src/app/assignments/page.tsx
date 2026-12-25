import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ArrowLeftIcon, ArrowRightIcon, FileTextIcon } from '@/components/icons'
import ShareFooter from '@/components/ShareFooter'

export default async function Assignments() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: assignments } = await supabase
    .from('assignments')
    .select('*')
    .order('order_index')

  const groups: { unit: string; items: any[] }[] = []
  for (const a of assignments || []) {
    const unit = a.unit_label || 'General'
    let g = groups.find((x) => x.unit === unit)
    if (!g) {
      g = { unit, items: [] }
      groups.push(g)
    }
    g.items.push(a)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <a
          href="/home"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Home
        </a>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">Assignments</h1>
        <p className="mt-1 text-slate-500">Unit-wise practice questions. Attempt them on paper first, then revise with the class notes.</p>

        {!assignments || assignments.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
            <FileTextIcon className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700">No assignments available yet.</p>
            <p className="text-sm text-slate-500">Check back soon — assignments are on the way.</p>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.unit} className="mt-8">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900">{g.unit}</h2>
                <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-amber-100">
                  {g.items.length} set{g.items.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="mt-3 space-y-3">
                {g.items.map((a) => (
                  <a
                    key={a.id}
                    href={`/assignments/${a.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-[0_12px_30px_-10px_rgba(245,158,11,0.4)] sm:p-5"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                      <FileTextIcon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-snug text-slate-900">{a.title}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition group-hover:from-amber-400 group-hover:to-orange-400">
                      Open <ArrowRightIcon className="h-4 w-4" />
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
