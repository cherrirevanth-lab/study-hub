'use client'

import { createBrowserClient } from '@/lib/supabase/browser'
import { useRouter } from 'next/navigation'
import { LogOutIcon } from '@/components/icons'

export default function SignOutButton() {
  const router = useRouter()
  const supabase = createBrowserClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <button
      onClick={signOut}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 active:scale-[0.98]"
    >
      <LogOutIcon className="h-4 w-4" />
      Sign out
    </button>
  )
}
