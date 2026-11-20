'use client'

import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBranding } from '@/hooks/use-branding'

export function Logo({
  href = '/',
  className,
  compact = false,
  inverted = false,
}: {
  href?: string
  className?: string
  compact?: boolean
  inverted?: boolean
}) {
  const { branding } = useBranding()
  const siteName = branding.siteName || 'Sikhon Academy'

  // Split name for elegant 2-line display if multiple words
  const words = siteName.trim().split(/\s+/)
  const firstWord = words[0] || siteName
  const remainingWords = words.slice(1).join(' ') || (branding.tagline ? 'Academy' : '')

  return (
    <Link
      href={href}
      className={cn('flex items-center gap-3 transition-transform hover:scale-105 active:scale-95', className)}
    >
      {branding.logoUrl ? (
        <div className="relative flex h-10 max-w-[160px] items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={branding.logoUrl}
            alt={siteName}
            className="h-10 w-auto max-w-full object-contain rounded-md"
          />
        </div>
      ) : (
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl shadow-md ring-1',
            inverted
              ? 'bg-white/10 text-white ring-white/20'
              : 'bg-gradient-to-br from-[#146373] to-[#0a4656] text-white ring-[#146373]/20'
          )}
        >
          <BookOpen className="size-5.5" />
        </span>
      )}

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[21px] font-bold tracking-tight',
              inverted ? 'text-white' : 'text-[#146373]'
            )}
          >
            {firstWord}
          </span>
          {remainingWords && (
            <span
              className={cn(
                'text-[10px] font-bold uppercase tracking-[0.2em] mt-0.5',
                inverted ? 'text-white/70' : 'text-[#146373]/70'
              )}
            >
              {remainingWords}
            </span>
          )}
        </span>
      )}
    </Link>
  )
}
