'use client'

import { useState } from 'react'
import { ArrowRightIcon } from '@/components/icons'

const APP_URL = 'https://study-hub-ruddy-nine.vercel.app'

export default function ShareFooter() {
  const [copied, setCopied] = useState(false)

  async function share() {
    const shareData = {
      title: 'StudyHub — Class Notes & Mock Tests',
      text: 'Share this with your friends and grow together. Class notes, assignments and mock tests for all our units:',
      url: APP_URL,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
        return
      }
      throw new Error('no native share')
    } catch {
      try {
        await navigator.clipboard.writeText(APP_URL)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      } catch {
        // clipboard unavailable: prompt fallback is handled by showing the link text
        setCopied(false)
      }
    }
  }

  return (
    <footer className="mt-12 border-t border-slate-200/70 pt-6 pb-2 text-center">
      <p className="text-base font-bold text-slate-800">Share this with your friends and grow together.</p>
      <p className="mt-1.5 break-all text-sm font-medium text-indigo-600">{APP_URL}</p>
      <button
        onClick={share}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
      >
        {copied ? 'Link copied — send it to your friends' : 'Share this app with friends'}
        <ArrowRightIcon className="h-4 w-4" />
      </button>
    </footer>
  )
}
