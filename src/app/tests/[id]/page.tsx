'use client'

import { useEffect, useState } from 'react'
import { createBrowserClient } from '@/lib/supabase/browser'
import { useParams, useRouter } from 'next/navigation'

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

  if (!questions.length) {
    return <div className="max-w-md mx-auto p-6">Loading test…</div>
  }

  const computedScore = Object.entries(answers).filter(([k, v]) => {
    const q = questions.find((q) => q.id === k)
    return q && q.correct_option === v
  }).length

  if (submitted) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
        <h1 className="text-2xl font-bold mb-4">Test Complete</h1>
        <p className="text-xl mb-6">Score: {score} / {questions.length}</p>
        <button
          onClick={() => router.push('/tests')}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Back to tests
        </button>
      </div>
    )
  }

  const q = questions[current]
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-4 text-sm text-gray-600">
        Question {current + 1} of {questions.length}
      </div>
      <h2 className="text-xl font-bold mb-4">{q.question}</h2>
      <div className="space-y-3">
        {['A', 'B', 'C', 'D'].map((opt) => {
          const val = q[`option_${opt.toLowerCase()}`]
          const checked = answers[q.id] === opt
          return (
            <label
              key={opt}
              className="cursor-pointer block p-3 border border-gray-300 rounded hover:bg-blue-50"
            >
              <input
                type="radio"
                name="q"
                value={opt}
                checked={checked}
                onChange={() =>
                  setAnswers({ ...answers, [q.id]: opt })
                }
                className="mr-2"
              />
              {opt}. {val}
            </label>
          )
        })}
      </div>
      <div className="mt-6 flex gap-3">
        {current > 0 && (
          <button
            onClick={() => setCurrent((c) => c - 1)}
            className="px-4 py-2 border border-gray-300 rounded"
          >
            Previous
          </button>
        )}
        {current < questions.length - 1 ? (
          <button
            onClick={() => setCurrent((c) => c + 1)}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Next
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
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Submit
          </button>
        )}
      </div>
    </div>
  )
}
