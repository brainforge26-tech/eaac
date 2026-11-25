'use client'

import { useEffect, useState } from 'react'
import { getSectionsByCourse, type ServerSection, type ServerLesson } from '@/serverdata/sections'
import type { ServerCourse } from '@/serverdata/courses'
import type { ServerTeacher } from '@/serverdata/teachers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EnrollButton } from '@/components/public/enroll-button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  BookOpen,
  Lock,
  Unlock,
  PlayCircle,
  FileText,
  Clock,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

// Custom YouTube Icon
function YoutubeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function stripHtml(html: string | null | undefined): string {
  if (!html) return ''
  return html.replace(/<[^>]*>?/gm, '')
}

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '5 min'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  if (mins === 0) return `${secs} sec`
  return `${mins} min`
}

function extractYouTubeId(url: string | null): string | null {
  if (!url) return null
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/
  const match = url.match(regExp)
  return match && match[2].length === 11 ? match[2] : null
}

interface PublicCourseCurriculumProps {
  course: ServerCourse
  instructor: ServerTeacher | null
}

export function PublicCourseCurriculum({ course, instructor }: PublicCourseCurriculumProps) {
  const [sections, setSections] = useState<ServerSection[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})

  // Preview Modal State
  const [activePreviewLesson, setActivePreviewLesson] = useState<ServerLesson | null>(null)

  // Locked Lesson Dialog State
  const [lockedLesson, setLockedLesson] = useState<ServerLesson | null>(null)

  useEffect(() => {
    getSectionsByCourse(course.id)
      .then((res) => {
        const data = res.data ?? []
        setSections(data)
        // Expand first section by default
        if (data.length > 0) {
          setExpandedSections({ [data[0].id]: true })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [course.id])

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Calculate totals
  const totalLessons = sections.reduce((acc, s) => acc + s.lessons.length, 0)
  const totalPreviewLessons = sections.reduce(
    (acc, s) => acc + s.lessons.filter((l) => l.isPreview).length,
    0
  )
  const totalDurationSeconds = sections.reduce(
    (acc, s) => acc + s.lessons.reduce((lAcc, l) => lAcc + (l.duration || 0), 0),
    0
  )

  const handleLessonClick = (lesson: ServerLesson) => {
    if (lesson.isPreview) {
      setActivePreviewLesson(lesson)
    } else {
      setLockedLesson(lesson)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course Curriculum</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (sections.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course Curriculum</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Curriculum details will be available soon.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="overflow-hidden border-border/80 shadow-sm">
        <CardHeader className="bg-muted/30 pb-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                কোর্স কারিকুলাম (Curriculum)
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                {sections.length}টি সেকশন • {totalLessons}টি লেসন
                {totalDurationSeconds > 0 && ` • ${Math.round(totalDurationSeconds / 60)} মিনিট মোট সময়`}
              </p>
            </div>

            {totalPreviewLessons > 0 && (
              <Badge variant="default" className="w-fit gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium">
                <Sparkles className="h-3 w-3" />
                {totalPreviewLessons}টি ফ্রি প্রিভিউ লেসন ফ্রি দেখুন
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-border/60">
            {sections.map((section, idx) => {
              const isExpanded = expandedSections[section.id] ?? false
              const sectionPreviewCount = section.lessons.filter((l) => l.isPreview).length

              return (
                <div key={section.id} className="bg-card">
                  {/* Section Header */}
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    className="flex w-full items-center justify-between p-4 text-left font-medium transition-colors hover:bg-muted/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-xs">
                        {idx + 1}
                      </div>
                      <span className="font-semibold text-foreground text-base truncate">
                        {section.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-muted-foreground hidden sm:inline">
                        {section.lessons.length}টি লেসন
                        {sectionPreviewCount > 0 && ` (${sectionPreviewCount}টি ফ্রি)`}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {/* Section Lessons List */}
                  {isExpanded && (
                    <div className="bg-muted/20 border-t border-border/40 px-4 py-2 divide-y divide-border/30">
                      {section.lessons.length === 0 ? (
                        <p className="py-3 text-xs text-muted-foreground text-center">
                          এই সেকশনে কোনো লেসন নেই।
                        </p>
                      ) : (
                        section.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            onClick={() => handleLessonClick(lesson)}
                            className={`group flex items-center justify-between py-3 px-2 rounded-xl transition-all cursor-pointer ${
                              lesson.isPreview
                                ? 'hover:bg-emerald-500/10 dark:hover:bg-emerald-500/20'
                                : 'hover:bg-muted/60'
                            }`}
                          >
                            {/* Left: Icon & Title */}
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                  lesson.isPreview
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {lesson.lessonType === 'VIDEO' ? (
                                  lesson.videoSource === 'YOUTUBE' ? (
                                    <YoutubeIcon className="h-4 w-4 text-red-500" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4" />
                                  )
                                ) : (
                                  <FileText className="h-4 w-4 text-blue-500" />
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-foreground text-sm truncate group-hover:text-primary transition-colors">
                                    {lesson.title}
                                  </span>
                                </div>
                                {lesson.description && (
                                  <p className="text-xs text-muted-foreground truncate max-w-md">
                                    {lesson.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Right: Badge & Status */}
                            <div className="flex items-center gap-3 shrink-0 ml-2">
                              {lesson.duration ? (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDuration(lesson.duration)}
                                </span>
                              ) : null}

                              {lesson.isPreview ? (
                                <Badge
                                  variant="outline"
                                  className="gap-1 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold text-xs py-0.5 px-2 hover:bg-emerald-500/20"
                                >
                                  <Unlock className="h-3 w-3 text-emerald-600" />
                                  <span>🔓 Preview</span>
                                </Badge>
                              ) : (
                                <Badge
                                  variant="secondary"
                                  className="gap-1 text-xs text-muted-foreground font-normal py-0.5 px-2"
                                >
                                  <Lock className="h-3 w-3" />
                                  <span>🔒 Locked</span>
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* ── Free Lesson Preview Modal ── */}
      <Dialog open={activePreviewLesson !== null} onOpenChange={(open) => !open && setActivePreviewLesson(null)}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <div className="inline-flex items-center gap-1.5 w-fit rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-3 py-1 text-xs font-bold mb-2">
              <Unlock className="h-3.5 w-3.5" />
              ফ্রি প্রিভিউ লেসন (Free Preview)
            </div>
            <DialogTitle className="text-xl font-bold">{activePreviewLesson?.title}</DialogTitle>
            {activePreviewLesson?.description && (
              <DialogDescription className="text-sm">{activePreviewLesson.description}</DialogDescription>
            )}
          </DialogHeader>

          <div className="mt-4">
            {activePreviewLesson?.lessonType === 'VIDEO' ? (
              activePreviewLesson.videoSource === 'YOUTUBE' && activePreviewLesson.youtubeUrl ? (
                <div
                  className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg select-none"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(activePreviewLesson.youtubeUrl)}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3`}
                    title={activePreviewLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                  <div className="absolute inset-x-0 top-0 h-14 z-10" onContextMenu={(e) => e.preventDefault()} />
                  <div className="absolute bottom-0 right-12 h-11 w-28 z-10" onContextMenu={(e) => e.preventDefault()} />
                </div>
              ) : activePreviewLesson.fileUrl ? (
                <div
                  className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg select-none"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <video
                    src={activePreviewLesson.fileUrl}
                    controls
                    autoPlay
                    controlsList="nodownload noplaybackrate"
                    disablePictureInPicture
                    onContextMenu={(e) => e.preventDefault()}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-48 items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
                  ভিডিও লোড করা যাচ্ছে না।
                </div>
              )
            ) : activePreviewLesson?.fileUrl ? (
              <div
                className="h-[500px] w-full overflow-hidden rounded-2xl border border-border bg-background"
                onContextMenu={(e) => e.preventDefault()}
              >
                <iframe
                  src={`${activePreviewLesson.fileUrl}${activePreviewLesson.isDownloadable === false ? '#toolbar=0&navpanes=0' : ''}`}
                  title={activePreviewLesson.title}
                  className="h-full w-full border-0"
                />
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
                PDF ফাইল পাওয়া যায়নি।
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Locked Lesson Enrollment Dialog ── */}
      <Dialog open={lockedLesson !== null} onOpenChange={(open) => !open && setLockedLesson(null)}>
        <DialogContent className="sm:max-w-md p-6">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 mb-2">
              <Lock className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center text-xl font-bold">
              কোর্সের এই লেসনটি লক করা আছে 🔒
            </DialogTitle>
            <DialogDescription className="text-center text-sm">
              <span className="font-semibold text-foreground">{lockedLesson?.title}</span> এবং সম্পূর্ণ কারিকুলাম আনলক করতে কোর্সে এনরোল করুন।
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 space-y-3 rounded-2xl border border-border/80 bg-muted/30 p-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">কোর্স:</span>
              <span className="font-bold text-foreground text-right">{course.title}</span>
            </div>
            {instructor && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">ইনস্ট্রাক্টর:</span>
                <span className="font-medium text-foreground">{instructor.user?.name}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">কোর্স ফি:</span>
              <span className="font-bold text-lg text-primary">৳{course.price}</span>
            </div>

            <div className="border-t border-border/50 pt-3 space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>সকল ভিডিও লেকচার ও PDF নোটের লাইফটাইম অ্যাক্সেস</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>কোর্স কমপ্লিশন ও প্রোগ্রেস ট্র্যাকিং</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>শিক্ষকের সাথে সরাসরি সাহায্য ও সাপোর্ট</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <EnrollButton course={course} />
            <Button variant="ghost" onClick={() => setLockedLesson(null)}>
              পরে দেখুন
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
