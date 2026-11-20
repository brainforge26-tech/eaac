'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, Sparkles, BookOpen } from 'lucide-react'
import { useBranding } from '@/hooks/use-branding'

export function AnimatedAppSplash() {
  const [visible, setVisible] = useState(true)
  const { branding } = useBranding()

  useEffect(() => {
    // Hide splash after 2.2 seconds
    const timer = setTimeout(() => {
      setVisible(false)
    }, 2200)
    return () => clearTimeout(timer)
  }, [])

  const splashLogo = branding.loadingLogoUrl || branding.logoUrl
  const primaryText = branding.loadingText || branding.siteName || 'Sikhon Academy'
  const subtitleText = branding.loadingSubtitle || branding.tagline || 'Excellence in Education'

  // Split primary text for multi-color gradient display
  const words = primaryText.trim().split(/\s+/)
  const firstWord = words[0] || primaryText
  const restWords = words.slice(1).join(' ')

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0F5D73] via-[#146373] to-[#083847] text-white"
        >
          {/* Radiant Ambient Glow Rings */}
          <div className="absolute size-80 rounded-full bg-cyan-400/20 blur-3xl animate-pulse" />
          <div className="absolute size-96 rounded-full bg-[#146373]/40 blur-[100px]" />

          {/* Center Logo Container */}
          <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
            {/* Animated Logo Emblem */}
            <motion.div
              initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.8, type: 'spring', stiffness: 120 }}
              className="relative flex size-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:size-28 p-3"
            >
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 opacity-30 blur-md animate-pulse" />
              {splashLogo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={splashLogo}
                  alt={primaryText}
                  className="relative z-10 max-h-16 w-auto max-w-full object-contain drop-shadow-md"
                />
              ) : (
                <GraduationCap className="relative size-14 text-cyan-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]" />
              )}

              {/* Decorative Corner Sparkle */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ delay: 0.6, duration: 0.4 }}
                className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-md"
              >
                <Sparkles className="size-4" />
              </motion.div>
            </motion.div>

            {/* App Brand Name */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="flex flex-col items-center gap-1.5"
            >
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl drop-shadow-md">
                {firstWord}{' '}
                {restWords && (
                  <span className="bg-gradient-to-r from-cyan-300 via-teal-200 to-emerald-300 bg-clip-text text-transparent">
                    {restWords}
                  </span>
                )}
              </h1>
              <p className="flex items-center gap-1.5 text-xs font-medium tracking-widest uppercase text-cyan-100/90 sm:text-sm">
                <BookOpen className="size-3.5" />
                {subtitleText}
              </p>
            </motion.div>

            {/* Subtle Progress Bar */}
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '120px', opacity: 1 }}
              transition={{ delay: 0.6, duration: 1.2, ease: 'easeInOut' }}
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/20"
            >
              <div className="h-full w-full bg-gradient-to-r from-cyan-300 to-emerald-400 rounded-full animate-pulse" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
