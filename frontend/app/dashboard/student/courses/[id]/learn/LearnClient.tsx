'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  getSectionsByCourse,
  ServerSection,
  ServerLesson,
} from '@/serverdata/sections'
import {
  getCourseProgress,
  toggleLessonProgress,
  ServerCourseProgress,
} from '@/serverdata/lessons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  FileText,
  Video,
  ChevronRight,
  ChevronDown,
  Download,
  ExternalLink,
  BookOpen,
  Award,
  PlayCircle,
  Lock,
  ShieldCheck,
} from 'lucide-react'

function YoutubeIcon({ className = "w-4 h-4 text-red-500" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  )
}

function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/
  const match = url.match(regExp)
  return match && match[2].length === 11 ? match[2] : null
}

function formatDuration(seconds?: number | null): string {
  if (!seconds) return ''
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (mins === 0) return `${secs}s`
  return `${mins}m`
}

export default function LearnClient() {
  const params = useParams()
  const searchParams = useSearchParams()
  const paramId = typeof params?.id === 'string' ? params.id : ''
  const queryId = searchParams?.get('id') ?? ''
  const courseId = (paramId && paramId !== '1' ? paramId : queryId) || paramId
  const { user } = useAuth()

  const [sections, setSections] = useState<ServerSection[]>([])
  const [activeLesson, setActiveLesson] = useState<ServerLesson | null>(null)
  const [progress, setProgress] = useState<ServerCourseProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})

  const fetchData = async () => {
    if (!courseId) return
    try {
      setLoading(true)
      const [secRes, progRes] = await Promise.all([
        getSectionsByCourse(courseId),
        getCourseProgress(courseId),
      ])

      if (secRes.success) {
        setSections(secRes.data)
        const initialExpanded: Record<string, boolean> = {}
        secRes.data.forEach((s) => {
          initialExpanded[s.id] = true
        })
        setExpandedSections(initialExpanded)

        const allLessons = secRes.data.flatMap((s) => s.lessons)
        if (allLessons.length > 0) {
          const completedIds = progRes.data?.completedLessonIds ?? []
          const firstIncomplete = allLessons.find((l) => !completedIds.includes(l.id))
          setActiveLesson(firstIncomplete ?? allLessons[0])
        }
      } else {
        setError(secRes.message)
      }

      if (progRes.success) {
        setProgress(progRes.data)
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load course lessons')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (courseId) {
      fetchData()
    }
  }, [courseId])

  const handleToggleCompletion = async (lessonId: string) => {
    try {
      const res = await toggleLessonProgress(lessonId)
      if (res.success) {
        const progRes = await getCourseProgress(courseId)
        if (progRes.success) {
          setProgress(progRes.data)
        }
        toast.success(res.data.isCompleted ? 'Lesson marked as completed! 🎉' : 'Marked as incomplete')
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to update progress')
    }
  }

  const allLessons = sections.flatMap((s) => s.lessons)
  const activeLessonIndex = allLessons.findIndex((l) => l.id === activeLesson?.id)
  const isCompleted = activeLesson ? progress?.completedLessonIds.includes(activeLesson.id) : false

  const handleNextLesson = () => {
    if (activeLessonIndex < allLessons.length - 1) {
      setActiveLesson(allLessons[activeLessonIndex + 1])
    }
  }

  const handlePrevLesson = () => {
    if (activeLessonIndex > 0) {
      setActiveLesson(allLessons[activeLessonIndex - 1])
    }
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl border border-border bg-card shadow-xs">
        <div className="space-y-1">
          <Link
            href="/dashboard/student/courses"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Courses</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span>Learning Portal</span>
          </h1>
        </div>

        {progress && (
          <div className="flex items-center gap-4 bg-muted/50 p-3 rounded-xl border border-border/60 min-w-64">
            <Award className="w-8 h-8 text-primary shrink-0" />
            <div className="space-y-1 flex-1">
              <div className="flex justify-between text-xs font-bold text-foreground">
                <span>Course Completion</span>
                <span>{progress.percentage}%</span>
              </div>
              <Progress value={progress.percentage} className="h-2" />
              <div className="text-[11px] text-muted-foreground">
                {progress.completedCount} of {progress.totalLessons} lessons completed
              </div>
            </div>
          </div>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="aspect-video w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="p-6 rounded-2xl bg-destructive/10 text-destructive text-sm font-semibold">
          {error}
        </div>
      )}

      {!loading && !error && allLessons.length === 0 && (
        <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card">
          <BookOpen className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-foreground mb-1">No Lessons Available Yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Your instructor has not uploaded any lessons for this course yet. Check back soon!
          </p>
        </div>
      )}

      {!loading && !error && allLessons.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-5">
            {activeLesson ? (
              <div className="space-y-5">
                <div
                  className="rounded-2xl border border-border bg-black overflow-hidden shadow-lg relative select-none"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  {activeLesson.lessonType === 'VIDEO' && activeLesson.videoSource === 'YOUTUBE' && (
                    <div className="relative aspect-video w-full overflow-hidden">
                      {extractYouTubeId(activeLesson.youtubeUrl) ? (
                        <>
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(activeLesson.youtubeUrl)}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3`}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title={activeLesson.title}
                          />
                          {/* Top bar click-shield to block "Copy link / Share / Watch later" */}
                          <div
                            className="absolute inset-x-0 top-0 h-14 z-10"
                            onContextMenu={(e) => e.preventDefault()}
                          />
                          {/* Bottom-right click-shield to block "Watch on YouTube" logo */}
                          <div
                            className="absolute bottom-0 right-12 h-11 w-28 z-10"
                            onContextMenu={(e) => e.preventDefault()}
                          />
                          {/* Dynamic Student Watermark */}
                          {user && (
                            <div className="pointer-events-none absolute right-4 top-16 z-20 rounded bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/70 backdrop-blur-[1px]">
                              {user.name} · {user.email}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center justify-center h-full text-white/60 text-sm">
                          Invalid YouTube URL
                        </div>
                      )}
                    </div>
                  )}

                  {activeLesson.lessonType === 'VIDEO' && activeLesson.videoSource === 'UPLOAD' && (
                    <div className="relative aspect-video w-full bg-black">
                      {activeLesson.fileUrl ? (
                        <>
                          <video
                            src={activeLesson.fileUrl}
                            controls
                            autoPlay
                            controlsList="nodownload noplaybackrate"
                            disablePictureInPicture
                            onContextMenu={(e) => e.preventDefault()}
                            poster={activeLesson.thumbnail ?? undefined}
                            className="w-full h-full object-contain"
                          />
                          {user && (
                            <div className="pointer-events-none absolute right-4 top-4 z-20 rounded bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/70 backdrop-blur-[1px]">
                              {user.name} · {user.email}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center justify-center h-full text-white/60 text-sm">
                          Video file URL not available
                        </div>
                      )}
                    </div>
                  )}

                  {activeLesson.lessonType === 'PDF' && (
                    <div
                      className="p-5 sm:p-6 bg-card text-card-foreground flex flex-col gap-4"
                      onContextMenu={(e) => e.preventDefault()}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <FileText className="w-5 h-5" />
                          </span>
                          <div>
                            <h3 className="text-base sm:text-lg font-bold">{activeLesson.title}</h3>
                            <p className="text-xs text-muted-foreground">
                              {activeLesson.isDownloadable !== false
                                ? 'PDF Lecture Document — View online or download'
                                : 'View-Only PDF Document (Download disabled by Admin)'}
                            </p>
                          </div>
                        </div>

                        {activeLesson.fileUrl ? (
                          <div className="flex flex-wrap items-center gap-2">
                            {activeLesson.isDownloadable !== false ? (
                              <>
                                <a
                                  href={activeLesson.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-xs transition-all"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Open Tab</span>
                                </a>
                                <a
                                  href={activeLesson.fileUrl}
                                  download
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:opacity-90 transition-all"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download PDF</span>
                                </a>
                              </>
                            ) : (
                              <Badge variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs">
                                <Lock className="w-3.5 h-3.5 text-amber-600" />
                                <span>View Only</span>
                              </Badge>
                            )}
                          </div>
                        ) : null}
                      </div>

                      {activeLesson.fileUrl ? (
                        <div className="relative w-full h-[550px] rounded-xl overflow-hidden border border-border bg-muted/30">
                          <iframe
                            src={`${activeLesson.fileUrl}${activeLesson.isDownloadable === false ? '#toolbar=0&navpanes=0' : ''}`}
                            className="w-full h-full"
                            title={activeLesson.title}
                          />
                          {activeLesson.isDownloadable === false && (
                            <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10px] text-white/80">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Protected View</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground py-12 text-center">PDF file link restricted</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {activeLesson.lessonType === 'PDF' && 'PDF Lesson'}
                          {activeLesson.lessonType === 'VIDEO' && activeLesson.videoSource === 'UPLOAD' && 'Cloudinary Video'}
                          {activeLesson.lessonType === 'VIDEO' && activeLesson.videoSource === 'YOUTUBE' && 'YouTube Video'}
                        </Badge>
                        {activeLesson.duration ? (
                          <span className="text-xs text-muted-foreground">
                            ⏱ {formatDuration(activeLesson.duration)}
                          </span>
                        ) : null}
                      </div>
                      <h2 className="text-xl font-bold text-foreground">{activeLesson.title}</h2>
                    </div>

                    <Button
                      onClick={() => handleToggleCompletion(activeLesson.id)}
                      variant={isCompleted ? 'default' : 'outline'}
                      className={`gap-2 font-bold transition-all shrink-0 ${
                        isCompleted ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isCompleted ? 'Completed ✓' : 'Mark as Complete'}</span>
                    </Button>
                  </div>

                  {activeLesson.description && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Lesson Overview</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{activeLesson.description}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePrevLesson}
                      disabled={activeLessonIndex <= 0}
                      className="gap-1.5 text-xs font-semibold"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous Lesson</span>
                    </Button>

                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleNextLesson}
                      disabled={activeLessonIndex >= allLessons.length - 1}
                      className="gap-1.5 text-xs font-semibold"
                    >
                      <span>Next Lesson</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs">
            <h3 className="font-bold text-base text-foreground flex items-center gap-2 pb-2 border-b border-border">
              <PlayCircle className="w-5 h-5 text-primary" />
              <span>Course Content</span>
            </h3>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {sections.map((section, sIdx) => {
                const isOpen = expandedSections[section.id] ?? true
                return (
                  <div key={section.id} className="rounded-xl border border-border/80 overflow-hidden bg-background">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSections((prev) => ({
                          ...prev,
                          [section.id]: !prev[section.id],
                        }))
                      }
                      className="w-full flex items-center justify-between p-3 bg-muted/30 hover:bg-muted/60 transition-colors text-left font-semibold text-xs text-foreground"
                    >
                      <span className="truncate pr-2">
                        {sIdx + 1}. {section.title}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-muted-foreground font-normal">
                          {section.lessons.length} items
                        </span>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-border/40">
                        {section.lessons.map((lesson) => {
                          const isActive = activeLesson?.id === lesson.id
                          const isDone = progress?.completedLessonIds.includes(lesson.id)

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setActiveLesson(lesson)}
                              className={`w-full flex items-start gap-2.5 p-3 text-left transition-all ${
                                isActive
                                  ? 'bg-primary/10 border-l-4 border-primary text-primary font-bold'
                                  : 'hover:bg-muted/40 text-foreground'
                              }`}
                            >
                              <span
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleToggleCompletion(lesson.id)
                                }}
                                className="mt-0.5 shrink-0 text-muted-foreground hover:text-emerald-500 transition-colors"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <Circle className="w-4 h-4" />
                                )}
                              </span>

                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-xs font-medium line-clamp-2">{lesson.title}</div>
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                  {lesson.lessonType === 'PDF' && (
                                    <span className="flex items-center gap-0.5 text-blue-500">
                                      <FileText className="w-3 h-3" /> PDF
                                    </span>
                                  )}
                                  {lesson.lessonType === 'VIDEO' && (
                                    <span className="flex items-center gap-0.5 text-red-500">
                                      {lesson.videoSource === 'YOUTUBE' ? (
                                        <YoutubeIcon className="w-3 h-3" />
                                      ) : (
                                        <Video className="w-3 h-3" />
                                      )}
                                      Video
                                    </span>
                                  )}
                                  {lesson.duration ? (
                                    <span>· {formatDuration(lesson.duration)}</span>
                                  ) : null}
                                </div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
