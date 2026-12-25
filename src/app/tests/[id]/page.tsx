'use client'

import { useEffect, useState } from 'react'
import { createBrowserClient } from '@/lib/supabase/browser'
import { useParams, useRouter } from 'next/navigation'
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  AwardIcon,
  CheckIcon,
  ClipboardCheckIcon,
} from '@/components/icons'

export default function TestPlayer() {
  const params = useParams()
  const [questions, setQuestions] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const router = useRouter()
  const supabase = createBrowserClient()

  useEffect(() => {
    ;(async () => {
      const { data: { user: u } } = await supabase.auth.getUser()
      setUser(u)
      const { data: qs } = await supabase
        .from('test_questions')
        .select('*')
        .eq('test_id', params.id)
        .order('order_index')
      setQuestions(qs || [])
    })()
  }, [params.id])

  // Switching apps/tabs (or minimizing) discards progress — test restarts at Question 1
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        setAnswers({})
        setCurrent(0)
        setSubmitted(false)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  if (!questions.length) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 font-semibold text-slate-700 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
          Loading test…
        </div>
      </div>
    )
  }

  const computedScore = Object.entries(answers).filter(([k, v]) => {
    const q = questions.find((q) => q.id === k)
    return q && q.correct_option === v
  }).length

  if (submitted) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 px-4 py-10">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_20px_50px_-12px_rgba(124,58,237,0.25)]">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-lg shadow-amber-200">
            <AwardIcon className="h-10 w-10" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Test Complete</h1>
          <p className="mt-1 text-slate-500">Here is how you did:</p>
          <p className="mt-4 text-5xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">{score}</span>
            <span className="text-2xl text-slate-400"> / {questions.length}</span>
          </p>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-500">{pct}% correct</p>
          <button
            onClick={() => router.push('/tests')}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 font-bold text-white shadow-lg shadow-violet-200 transition hover:from-violet-500 hover:to-indigo-500 active:scale-[0.99]"
          >
            Back to tests
          </button>
        </div>

        <div className="mx-auto mt-6 max-w-2xl space-y-3 pb-4">
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">Review answers &amp; explanations</h2>
          {questions.map((qq: any, idx: number) => {
            const your = answers[qq.id]
            const correctText = qq[`option_${qq.correct_option?.toLowerCase()}`]
            const yourText = your ? qq[`option_${your.toLowerCase()}`] : 'Not answered'
            const isRight = your === qq.correct_option
            return (
              <div
                key={qq.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm ${isRight ? 'border-emerald-200' : 'border-red-200'}`}
              >
                <p className="font-bold text-slate-900">
                  Q{idx + 1}. {qq.question}
                </p>
                <p className={`mt-2 text-sm font-semibold ${isRight ? 'text-emerald-700' : 'text-red-600'}`}>
                  Your answer: {your ? `${your}. ` : ''}{yourText} {isRight ? '✓' : '✗'}
                </p>
                {!isRight && (
                  <p className="mt-1 text-sm font-semibold text-emerald-700">
                    Correct answer: {qq.correct_option}. {correctText}
                  </p>
                )}
                {qq.explanation && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{qq.explanation}</p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const q = questions[current]
  const progress = ((current + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
        <button
          onClick={() => router.push('/tests')}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
        >
          <ArrowLeftIcon className="h-4 w-4" /> All tests
        </button>

        <div className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)] sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-violet-600">
              <ClipboardCheckIcon className="h-5 w-5" />
              Question {current + 1} of {questions.length}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <h2 className="mt-6 text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl">{q.question}</h2>

          <div className="mt-6 space-y-3">
            {['A', 'B', 'C', 'D'].map((opt) => {
              const val = q[`option_${opt.toLowerCase()}`]
              const checked = answers[q.id] === opt
              return (
                <label
                  key={opt}
                  className={`group flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 p-4 transition active:scale-[0.99] ${
                    checked
                      ? 'border-violet-600 bg-violet-50 shadow-[0_8px_20px_-8px_rgba(124,58,237,0.5)]'
                      : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="q"
                    value={opt}
                    checked={checked}
                    onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold transition ${
                      checked ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-violet-100 group-hover:text-violet-700'
                    }`}
                  >
                    {checked ? <CheckIcon className="h-4 w-4" /> : opt}
                  </span>
                  <span className={`font-medium ${checked ? 'text-violet-900' : 'text-slate-700'}`}>{val}</span>
                </label>
              )
            })}
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <AlertIcon className="h-3.5 w-3.5 shrink-0" />
            {answers[q.id]
              ? 'You can change your answer before submitting. Switching apps resets this test to Question 1.'
              : 'Pick an answer to continue — you can change it before submitting. Switching apps resets this test to Question 1.'}
          </p>

          <div className="mt-7 flex gap-3">
            {current > 0 ? (
              <button
                onClick={() => setCurrent((c) => c - 1)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
              >
                <ArrowLeftIcon className="h-4 w-4" /> Previous
              </button>
            ) : (
              <span />
            )}
            {current < questions.length - 1 ? (
              <button
                onClick={() => setCurrent((c) => c + 1)}
                disabled={!answers[q.id]}
                className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-bold text-white shadow-lg shadow-violet-200 transition hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                Next <ArrowRightIcon className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={async () => {
                  setScore(computedScore)
                  await supabase.from('test_attempts').insert({
                    user_id: user!.id,
                    test_id: params.id,
                    score: computedScore,
                    total_questions: questions.length,
                  })
                  setSubmitted(true)
                }}
                className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 font-bold text-white shadow-lg shadow-emerald-200 transition hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98]"
              >
                <CheckIcon className="h-4 w-4" /> Submit test
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
