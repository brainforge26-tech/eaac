'use client'

import Link from 'next/link'
import { Clock, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { getCourseIcon } from '@/lib/course-icons'
import { formatCurrency } from '@/lib/format'
import { CourseReviewStats } from '@/components/cards/course-review-stats'
import type { CourseWithTeacher } from '@/services'

function stripHtml(html: string | undefined | null): string {
  if (!html) return ''
  return html.replace(/<[^>]*>?/gm, '').trim()
}

export function CourseCard({ course }: { course: CourseWithTeacher }) {
  const Icon = getCourseIcon(course.icon)
  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_4px_20px_rgba(1,15,63,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(1,15,63,0.12)]">
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-3 sm:p-4">
        <span className="flex size-9 sm:size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF2F4] text-[#146373] transition-colors group-hover:bg-[#146373] group-hover:text-white">
          <Icon className="size-4 sm:size-5" />
        </span>
        <Badge variant="secondary" className="truncate text-[10px] sm:text-xs px-2 py-0.5 max-w-[100px] sm:max-w-none">
          {course.category}
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2 p-3 sm:p-4 pt-0 sm:pt-0">
        <div className="flex flex-col gap-1 min-h-[2.4rem] sm:min-h-[3rem]">
          <h3 className="font-display text-xs sm:text-base font-bold leading-tight text-foreground line-clamp-2">
            {course.title}
          </h3>
          <p className="hidden sm:line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {stripHtml(course.description)}
          </p>
        </div>

        <div className="text-[11px] sm:text-xs">
          <CourseReviewStats courseId={course.id} fallbackRating={course.rating} />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-[10px] sm:text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3 shrink-0" />
            {course.duration}
          </span>
          <span className="flex items-center gap-1">
            <Users className="size-3 shrink-0" />
            {course.seats} seats
          </span>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t p-3 sm:p-4 bg-slate-50/50">
        <span className="font-display text-xs sm:text-base font-extrabold text-primary">
          {formatCurrency(course.price)}
        </span>
        <Button
          render={<Link href={`/courses/course?slug=${course.slug}`} />}
          size="xs"
          className="w-full sm:w-auto rounded-full bg-[#146373] text-white hover:bg-[#0F5D73] text-[11px] sm:text-xs py-1 px-3"
        >
          বিস্তারিত
        </Button>
      </CardFooter>
    </Card>
  )
}
