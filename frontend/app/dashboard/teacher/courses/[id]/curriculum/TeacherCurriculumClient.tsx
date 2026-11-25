'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  getSectionsByCourse,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
  ServerSection,
  ServerLesson,
} from '@/serverdata/sections'
import {
  createLesson,
  updateLesson,
  deleteLesson,
  reorderLessons,
} from '@/serverdata/lessons'
import { getCourse, type ServerCourse } from '@/serverdata/courses'
import { useAuth } from '@/hooks/use-auth'
import { Badge } from '@/components/ui/badge'
import { SectionItem } from '@/components/curriculum/SectionItem'
import { SectionModal } from '@/components/curriculum/SectionModal'
import { LessonModal } from '@/components/curriculum/LessonModal'
import { ConfirmDeleteModal } from '@/components/curriculum/ConfirmDeleteModal'
import { Button } from '@/components/ui/button'
import { SectionCard } from '@/components/dashboard/section-card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { ArrowLeft, Plus, BookOpen, Layers } from 'lucide-react'

export default function TeacherCurriculumClient() {
  const params = useParams()
  const searchParams = useSearchParams()
  const paramId = typeof params?.id === 'string' ? params.id : ''
  const queryId = searchParams?.get('id') ?? ''
  const courseId = (paramId && paramId !== '1' ? paramId : queryId) || paramId
  const { user } = useAuth()

  const [course, setCourse] = useState<ServerCourse | null>(null)
  const [sections, setSections] = useState<ServerSection[]>([])
  const [creatingQuickSection, setCreatingQuickSection] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false)
  const [sectionToEdit, setSectionToEdit] = useState<ServerSection | null>(null)

  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [lessonToEdit, setLessonToEdit] = useState<ServerLesson | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'SECTION' | 'LESSON'
    item: ServerSection | ServerLesson
  } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchSections = async () => {
    if (!courseId) return
    try {
      setLoading(true)
      const res = await getSectionsByCourse(courseId)
      if (res.success) {
        setSections(res.data)
      } else {
        setError(res.message)
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load course curriculum')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (courseId) {
      getCourse(courseId).then(setCourse).catch(() => {})
      fetchSections()
    }
  }, [courseId])

  const handleQuickStartUpload = async () => {
    if (!courseId) return
    setCreatingQuickSection(true)
    try {
      const res = await createSection({ courseId, title: 'Module 1: Course Content' })
      if (res.success && res.data) {
        await fetchSections()
        setActiveSectionId(res.data.id)
        setLessonToEdit(null)
        setIsLessonModalOpen(true)
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to initialize section')
    } finally {
      setCreatingQuickSection(false)
    }
  }

  const handleSaveSection = async (title: string) => {
    try {
      if (sectionToEdit) {
        const res = await updateSection(sectionToEdit.id, { title })
        if (res.success) {
          toast.success('Section renamed successfully')
          fetchSections()
        }
      } else {
        const res = await createSection({ courseId, title })
        if (res.success) {
          toast.success('New section created successfully')
          fetchSections()
        }
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save section')
    }
  }

  const handleMoveSectionUp = async (index: number) => {
    if (index <= 0) return
    const updated = [...sections]
    const temp = updated[index]
    updated[index] = updated[index - 1]
    updated[index - 1] = temp

    const reordered = updated.map((s, idx) => ({ id: s.id, order: idx }))
    setSections(updated)

    try {
      await reorderSections(reordered)
      toast.success('Section order updated')
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to reorder sections')
      fetchSections()
    }
  }

  const handleMoveSectionDown = async (index: number) => {
    if (index >= sections.length - 1) return
    const updated = [...sections]
    const temp = updated[index]
    updated[index] = updated[index + 1]
    updated[index + 1] = temp

    const reordered = updated.map((s, idx) => ({ id: s.id, order: idx }))
    setSections(updated)

    try {
      await reorderSections(reordered)
      toast.success('Section order updated')
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to reorder sections')
      fetchSections()
    }
  }

  const handleOpenAddLesson = (sectionId: string) => {
    setActiveSectionId(sectionId)
    setLessonToEdit(null)
    setIsLessonModalOpen(true)
  }

  const handleOpenEditLesson = (lesson: ServerLesson) => {
    setActiveSectionId(lesson.sectionId)
    setLessonToEdit(lesson)
    setIsLessonModalOpen(true)
  }

  const handleSaveLesson = async (formData: FormData) => {
    try {
      if (lessonToEdit) {
        const res = await updateLesson(lessonToEdit.id, formData)
        if (res.success) {
          toast.success('Lesson updated successfully')
          fetchSections()
        }
      } else {
        const res = await createLesson(formData)
        if (res.success) {
          toast.success('Lesson created successfully')
          fetchSections()
        }
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save lesson')
      throw err
    }
  }

  const handleReorderLessons = async (sectionId: string, updatedLessons: ServerLesson[]) => {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, lessons: updatedLessons } : s)),
    )

    try {
      const payload = updatedLessons.map((l, idx) => ({ id: l.id, order: idx }))
      await reorderLessons(payload)
      toast.success('Lesson order saved')
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to reorder lessons')
      fetchSections()
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      if (deleteTarget.type === 'SECTION') {
        const res = await deleteSection(deleteTarget.item.id)
        if (res.success) {
          toast.success('Section deleted successfully')
          fetchSections()
        }
      } else if (deleteTarget.type === 'LESSON') {
        const res = await deleteLesson(deleteTarget.item.id)
        if (res.success) {
          toast.success('Lesson deleted successfully')
          fetchSections()
        }
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to delete item')
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  const totalLessons = sections.reduce((sum, s) => sum + s.lessons.length, 0)

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href={user?.role === 'admin' ? '/dashboard/admin/courses' : '/dashboard/teacher/courses'}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{user?.role === 'admin' ? 'Back to Admin Courses' : 'Back to Assigned Courses'}</span>
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-primary" />
              <span>{course ? course.title : 'Course Curriculum Builder'}</span>
            </h1>
            {course?.courseType && (
              <Badge variant={course.courseType === 'VIDEO' ? 'destructive' : 'secondary'}>
                {course.courseType === 'VIDEO' ? 'Video Course' : course.courseType === 'PDF' ? 'PDF Course' : 'Regular Course'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Upload PDFs, direct videos, or YouTube lectures organized into modules.
          </p>
        </div>

        <Button
          onClick={() => {
            setSectionToEdit(null)
            setIsSectionModalOpen(true)
          }}
          className="gap-2 font-bold shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Section</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
          <div className="p-3 rounded-lg bg-primary/10 text-primary">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-foreground">{sections.length}</div>
            <div className="text-xs text-muted-foreground font-medium">Total Sections</div>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
          <div className="p-3 rounded-lg bg-blue-500/10 text-blue-500">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-foreground">{totalLessons}</div>
            <div className="text-xs text-muted-foreground font-medium">Total Lessons</div>
          </div>
        </div>
      </div>

      <SectionCard title="Curriculum Sections & Lessons">
        {loading && (
          <div className="space-y-4 py-4">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        )}

        {!loading && error && (
          <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">
            {error}
          </div>
        )}

        {!loading && !error && sections.length === 0 && (
          <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-border bg-muted/20">
            <Layers className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-foreground mb-1">No Videos or PDFs Uploaded Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              Click below to upload your first {course?.courseType === 'VIDEO' ? 'Video' : course?.courseType === 'PDF' ? 'PDF' : 'Lesson'} right away, or create a custom module section.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                onClick={handleQuickStartUpload}
                disabled={creatingQuickSection}
                className="gap-2 font-semibold shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {creatingQuickSection
                    ? 'Preparing…'
                    : course?.courseType === 'VIDEO'
                      ? 'Upload First Video'
                      : course?.courseType === 'PDF'
                        ? 'Upload First PDF'
                        : 'Quick Upload Lesson'}
                </span>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSectionToEdit(null)
                  setIsSectionModalOpen(true)
                }}
                className="gap-2 font-semibold"
              >
                <Layers className="w-4 h-4" />
                <span>Create Custom Section</span>
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && sections.length > 0 && (
          <div className="space-y-4">
            {sections.map((section, idx) => (
              <SectionItem
                key={section.id}
                section={section}
                sectionIndex={idx}
                totalSections={sections.length}
                onRenameSection={(sec) => {
                  setSectionToEdit(sec)
                  setIsSectionModalOpen(true)
                }}
                onDeleteSection={(sec) =>
                  setDeleteTarget({ type: 'SECTION', item: sec })
                }
                onMoveSectionUp={handleMoveSectionUp}
                onMoveSectionDown={handleMoveSectionDown}
                onAddLesson={handleOpenAddLesson}
                onEditLesson={handleOpenEditLesson}
                onDeleteLesson={(les) =>
                  setDeleteTarget({ type: 'LESSON', item: les })
                }
                onReorderLessons={handleReorderLessons}
              />
            ))}
          </div>
        )}
      </SectionCard>

      <SectionModal
        isOpen={isSectionModalOpen}
        onClose={() => setIsSectionModalOpen(false)}
        onSave={handleSaveSection}
        initialTitle={sectionToEdit?.title ?? ''}
      />

      {activeSectionId && (
        <LessonModal
          isOpen={isLessonModalOpen}
          onClose={() => setIsLessonModalOpen(false)}
          onSave={handleSaveLesson}
          sectionId={activeSectionId}
          lessonToEdit={lessonToEdit}
          defaultLessonType={course?.courseType === 'VIDEO' ? 'VIDEO' : 'PDF'}
        />
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={deleteTarget?.type === 'SECTION' ? 'Delete Section?' : 'Delete Lesson?'}
        description={
          deleteTarget?.type === 'SECTION'
            ? `Are you sure you want to delete "${deleteTarget.item.title}"? This will permanently remove all lessons and materials inside this section.`
            : `Are you sure you want to delete "${deleteTarget?.item.title}"? This action cannot be undone.`
        }
        loading={isDeleting}
      />
    </div>
  )
}
