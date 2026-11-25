'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getCourses } from '@/serverdata/courses'
import { getTeachers } from '@/serverdata/teachers'
import type { ServerCourse } from '@/serverdata/courses'
import type { ServerTeacher } from '@/serverdata/teachers'
import { getCourseIcon } from '@/lib/course-icons'
import { formatCurrency } from '@/lib/format'
import { EnrollButton } from '@/components/public/enroll-button'
import { CourseReviewSection } from '@/components/public/course-review-section'
import { PublicCourseCurriculum } from '@/components/public/PublicCourseCurriculum'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  ClockIcon,
  UsersIcon,
  CalendarIcon,
  CheckCircle2Icon,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Award,
} from 'lucide-react'

export default function CourseDetailClient() {
  const params = useParams()
  const searchParams = useSearchParams()
  const rawSlug = params?.slug as string
  const querySlug = searchParams?.get('slug')
  const slug = (rawSlug && rawSlug !== 'course' ? rawSlug : querySlug) || querySlug || rawSlug

  const [course, setCourse] = useState<ServerCourse | null>(null)
  const [instructor, setInstructor] = useState<ServerTeacher | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFoundFlag, setNotFoundFlag] = useState(false)
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false)

  useEffect(() => {
    if (!slug) return
    getCourses({ limit: 100 })
      .then(async ({ data }) => {
        const found = data.find((c) => c.slug === slug)
        if (!found) { setNotFoundFlag(true); return }
        setCourse(found)

        if (found.teacherId) {
          try {
            const { data: teachers } = await getTeachers({ limit: 100 })
            const teacher = teachers.find((t) => t.id === found.teacherId)
            setInstructor(teacher ?? null)
          } catch {
            // instructor not critical
          }
        }
      })
      .catch(() => setNotFoundFlag(true))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="w-[90%] max-w-[1440px] mx-auto px-4 py-16 md:px-6">
        <div className="space-y-6">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="h-12 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="h-48 animate-pulse rounded-3xl bg-muted" />
              <div className="h-48 animate-pulse rounded-3xl bg-muted" />
            </div>
            <div className="lg:col-span-5 h-72 animate-pulse rounded-3xl bg-muted" />
          </div>
        </div>
      </div>
    )
  }

  if (notFoundFlag || !course) return null

  const Icon = getCourseIcon(course.icon)
  const syllabus = [
    `Build strong fundamentals for ${course.title}`,
    `Practice through guided exercises and mentor support`,
    `Learn at a pace that fits your goals and schedule`,
    `Get personalized guidance from experienced instructors`,
  ]

  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/60 bg-gradient-to-r from-primary/10 via-background to-secondary/30">
        <div className="w-[90%] max-w-[1440px] mx-auto px-4 py-10 md:px-6 md:py-14">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col gap-4 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="w-fit text-sm font-semibold px-3 py-1">{course.category}</Badge>
                <Badge variant="outline" className="w-fit border-primary/30 text-primary font-medium text-xs">
                  {course.level} Level
                </Badge>
                {course.courseType === 'VIDEO' && (
                  <Badge className="w-fit bg-rose-600 text-white text-xs">ভিডিও কোর্স</Badge>
                )}
                {course.courseType === 'PDF' && (
                  <Badge className="w-fit bg-sky-600 text-white text-xs">পিডিএফ কোর্স</Badge>
                )}
              </div>

              {course.thumbnail && (
                <div className="aspect-video w-full max-w-xl overflow-hidden rounded-2xl border border-border/60 shadow-md">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="flex items-start gap-5">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-sm">
                  <Icon className="size-8" />
                </div>
                <div className="flex flex-col gap-3">
                  <h1 className="font-display text-3xl font-bold text-balance text-foreground md:text-5xl">
                    {course.title}
                  </h1>
                  <div>
                    <Button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('curriculum-section')
                        if (el) el.scrollIntoView({ behavior: 'smooth' })
                      }}
                      variant="outline"
                      className="rounded-full border-primary/40 bg-primary/10 text-primary font-bold hover:bg-primary hover:text-white transition-all shadow-xs gap-2 px-5 py-2 text-sm"
                    >
                      <BookOpen className="size-4" />
                      <span>Show Curriculum & Materials ↓</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {instructor && (
              <div className="flex items-center gap-4 py-2 shrink-0">
                <Avatar className="size-16 border-2 border-primary/30 shadow-xs shrink-0">
                  <AvatarImage src={instructor.user?.avatar ?? '/placeholder.svg'} alt={instructor.user?.name ?? ''} />
                  <AvatarFallback className="text-lg font-bold">{instructor.user?.name ? instructor.user.name.charAt(0) : 'T'}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                    <Award className="size-3.5" /> Course Instructor
                  </span>
                  <span className="font-display font-bold text-foreground text-base leading-tight">{instructor.user?.name}</span>
                  <span className="text-xs font-medium text-muted-foreground">{instructor.subject}</span>
                  <span className="text-xs text-muted-foreground/70">{instructor.experienceYears} years experience</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="w-[90%] max-w-[1440px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col gap-8">
              <Card className="rounded-3xl border-border/80 shadow-xs overflow-hidden">
                <CardHeader className="bg-muted/30 border-b border-border/50 pb-4">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <span>Course Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 relative">
                  <div
                    className={`transition-all duration-300 ${
                      !isOverviewExpanded ? 'max-h-[260px] overflow-hidden relative' : ''
                    }`}
                  >
                    <div
                      className="prose max-w-none dark:prose-invert text-foreground leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_li]:my-1 [&_a]:text-primary [&_a]:underline [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-2.5 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2"
                      dangerouslySetInnerHTML={{ __html: course.description }}
                    />
                    {!isOverviewExpanded && (
                      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-card via-card/85 to-transparent pointer-events-none" />
                    )}
                  </div>

                  <div className="pt-3 flex justify-center border-t border-border/40 mt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsOverviewExpanded(!isOverviewExpanded)}
                      className="font-bold text-primary hover:text-primary hover:bg-primary/10 rounded-full px-6 gap-2"
                    >
                      {isOverviewExpanded ? (
                        <>Read Less <ChevronUp className="size-4" /></>
                      ) : (
                        <>Read More <ChevronDown className="size-4" /></>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-border/80 shadow-xs">
                <CardHeader className="bg-muted/30 border-b border-border/50 pb-4">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span>What You Will Learn</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {syllabus.map((item) => (
                      <li key={item} className="flex items-start gap-3 p-3 rounded-2xl bg-muted/20 border border-border/40">
                        <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                        <span className="text-sm font-medium text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-5">
              <Card className="rounded-3xl border-2 border-primary/30 shadow-md bg-card lg:sticky lg:top-24 overflow-hidden">
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b border-border/60">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Course Fee</span>
                  <div className="font-display text-4xl font-extrabold text-primary mt-1">
                    {formatCurrency(course.price)}
                  </div>
                </div>

                <CardContent className="flex flex-col gap-6 p-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border/50">
                      <div className="flex items-center gap-3 text-sm">
                        <ClockIcon className="size-4 text-primary" />
                        <span className="text-muted-foreground font-medium">Duration</span>
                      </div>
                      <span className="font-bold text-foreground text-sm">{course.duration}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border/50">
                      <div className="flex items-center gap-3 text-sm">
                        <UsersIcon className="size-4 text-primary" />
                        <span className="text-muted-foreground font-medium">Batch Capacity</span>
                      </div>
                      <span className="font-bold text-foreground text-sm">{course.seats} Students</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border/50">
                      <div className="flex items-center gap-3 text-sm">
                        <CalendarIcon className="size-4 text-primary" />
                        <span className="text-muted-foreground font-medium">Skill Level</span>
                      </div>
                      <span className="font-bold text-foreground text-sm">{course.level}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-3">
                    <EnrollButton course={course} />
                    <Button render={<Link href="/contact" />} variant="outline" className="w-full rounded-2xl font-semibold">
                      Ask a Question / Direct Inquiry
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div id="curriculum-section" className="mt-14 scroll-mt-24">
            <PublicCourseCurriculum course={course} instructor={instructor} />
          </div>

          <div className="mt-14 pb-16">
            <CourseReviewSection courseId={course.id} />
          </div>
        </div>
      </section>
    </div>
  )
}
