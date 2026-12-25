import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SignOutButton from './SignOutButton'
import ShareFooter from '@/components/ShareFooter'
import {
  ArrowRightIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  GraduationCapIcon,
} from '@/components/icons'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ count: lessonCount }, { count: testCount }, { count: assignmentCount }] = await Promise.all([
    supabase.from('lessons').select('*', { count: 'exact', head: true }),
    supabase.from('tests').select('*', { count: 'exact', head: true }),
    supabase.from('assignments').select('*', { count: 'exact', head: true }),
  ])

  const firstName = (user.email || 'there').split('@')[0]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200">
              <GraduationCapIcon className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">StudyHub</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[180px] truncate text-sm font-medium text-slate-500 sm:block">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Good to see you, {firstName}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          What do you want to do <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">today?</span>
        </h1>
        <p className="mt-2 max-w-xl text-slate-500">Revise a chapter, or test yourself with a mock test. Your scores and revisits are saved automatically.</p>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <a
            href="/notes"
            className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(16,185,129,0.35)] sm:p-8"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200">
              <BookOpenIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Class Notes</h2>
            <p className="mt-1.5 text-slate-500">Read lessons chapter by chapter, at your pace.</p>
            <span className="mt-5 inline-flex items-center gap-2 font-bold text-emerald-600">
              {lessonCount ?? 0} lesson{(lessonCount ?? 0) === 1 ? '' : 's'} available
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>

          <a
            href="/tests"
            className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(124,58,237,0.35)] sm:p-8"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
              <ClipboardCheckIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Mock Test</h2>
            <p className="mt-1.5 text-slate-500">Answer questions and check your score instantly.</p>
            <span className="mt-5 inline-flex items-center gap-2 font-bold text-violet-600">
              {testCount ?? 0} mock test{(testCount ?? 0) === 1 ? '' : 's'} available
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>

          <a
            href="/assignments"
            className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(245,158,11,0.4)] sm:p-8"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200">
              <FileTextIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Assignments</h2>
            <p className="mt-1.5 text-slate-500">Unit-wise practice questions. Attempt first, then revise with notes.</p>
            <span className="mt-5 inline-flex items-center gap-2 font-bold text-amber-600">
              {assignmentCount ?? 0} assignment set{(assignmentCount ?? 0) === 1 ? '' : 's'} available
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">Tip: bookmark this page — you will stay signed in on this device.</p>

        <ShareFooter />
      </main>
    </div>
  )
}
