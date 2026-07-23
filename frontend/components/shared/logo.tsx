import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({
  href = '/',
  className,
  compact = false,
}: {
  href?: string
  className?: string
  compact?: boolean
}) {
  return (
    <Link href={href} className={cn('flex items-center gap-3 transition-transform hover:scale-105 active:scale-95', className)}>
      <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#146373] to-[#0a4656] text-white shadow-md ring-1 ring-[#146373]/20">
        <BookOpen className="size-5.5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[22px] font-bold tracking-tight text-[#146373]">
            DOHS
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#146373]/70">
            Coaching Center
          </span>
        </span>
      )}
    </Link>
  )
}
