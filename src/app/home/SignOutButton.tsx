'use client'

import { createBrowserClient } from '@/lib/supabase/browser'
import { useRouter } from 'next/navigation'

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
      className="text-sm text-red-600 hover:underline"
    >
      Sign out
    </button>
  )
}
