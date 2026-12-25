'use client'

import { useState } from 'react'
import { createBrowserClient } from '@/lib/supabase/browser'
import { useRouter } from 'next/navigation'
import {
  AlertIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  GraduationCapIcon,
  LockIcon,
  MailIcon,
  RepeatIcon,
} from '@/components/icons'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createBrowserClient()
  const router = useRouter()

  async function signIn(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      setLoading(false)
      setError(error.message)
      return
    }
    // Backfill profile row for users created before profiles existed
    if (data.user) {
      await supabase
        .from('profiles')
        .upsert({ id: data.user.id, email }, { onConflict: 'id', ignoreDuplicates: true })
    }
    setLoading(false)
    router.push('/home')
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute right-24 top-1/2 h-40 w-40 rounded-full bg-amber-300/20" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <GraduationCapIcon className="h-6 w-6" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">StudyHub</span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Learn one chapter at a time. Test yourself before the exam does.
          </h2>
          <ul className="mt-8 space-y-4 text-indigo-50">
            <li className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15"><BookOpenIcon className="h-5 w-5" /></span>
              Class notes, chapter by chapter
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15"><ClipboardCheckIcon className="h-5 w-5" /></span>
              Mock tests with instant scores
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15"><RepeatIcon className="h-5 w-5" /></span>
              Revisits tracked, progress remembered
            </li>
          </ul>
        </div>
        <p className="relative text-sm text-indigo-200">For students, classmates and quick revision — anywhere, any orientation.</p>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-4 sm:p-8 lg:min-h-0">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
              <GraduationCapIcon className="h-6 w-6" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">StudyHub</span>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_20px_50px_-12px_rgba(79,70,229,0.25)] sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
            <p className="mt-1 text-sm text-slate-500">Sign in to continue to your notes and mock tests.</p>
            <form onSubmit={signIn} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Email</label>
                <div className="relative">
                  <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                    type="password"
                    autoComplete="current-password"
                    required
                    placeholder="Your password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <button
                className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 font-bold text-white shadow-lg shadow-indigo-200 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] disabled:opacity-60"
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">
              New here?{' '}
              <a href="/signup" className="font-semibold text-indigo-600 hover:text-indigo-800 hover:underline">
                Create account
              </a>
            </p>
          </div>
          <p className="mt-5 text-center text-xs text-slate-400">Your login stays saved on this device.</p>
        </div>
      </div>
    </div>
  )
}
