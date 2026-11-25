'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Plus, Pencil, Trash2, Video, FileText } from 'lucide-react'
import { toast } from 'sonner'

import { getCourses } from '@/services'
import { deleteCourse, type ServerCourse } from '@/serverdata/courses'
import { SectionCard } from '@/components/dashboard/section-card'
import { DataTable } from '@/components/dashboard/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<ServerCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // ── Data fetch ─────────────────────────────────────────────────────────────
  const fetchCourses = () => {
    setLoading(true)
    getCourses()
      .then(setCourses)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchCourses() }, [])

  // ── Delete — DELETE /api/courses/:id ──────────────────────────────────────
  async function handleDelete(course: ServerCourse) {
    if (!confirm(`Are you sure you want to delete "${course.title}"?`)) return
    setDeletingId(course.id)
    try {
      await deleteCourse(course.id)
      toast.success('Course deleted')
      setCourses((prev) => prev.filter((c) => c.id !== course.id))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete course')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-r from-primary/10 via-background to-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <BookOpen className="h-4 w-4" />
              Course Management
            </div>
            <h1 className="font-display text-3xl font-semibold text-foreground">
              Courses
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Review the current course catalog, edit details, manage curriculum, and remove obsolete offerings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button render={<Link href="/dashboard/admin" />} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button render={<Link href="/dashboard/admin/courses/register" />}>
              <Plus className="mr-2 h-4 w-4" />
              Add Course
            </Button>
          </div>
        </div>
      </div>

      {/* ── Course List Table ── */}
      <SectionCard
        title={`Courses (${courses.length})`}
        description="All available courses registered in the platform."
      >
        {loading ? (
          <p className="py-8 text-center text-muted-foreground">Loading courses…</p>
        ) : error ? (
          <p className="py-8 text-center text-destructive">{error}</p>
        ) : courses.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">No courses found.</p>
        ) : (
          <DataTable<ServerCourse>
            columns={[
              {
                header: 'Course',
                accessor: (row) => (
                  <div className="flex items-center gap-3">
                    {row.thumbnail ? (
                      <img
                        src={row.thumbnail}
                        alt={row.title}
                        className="h-10 w-16 shrink-0 rounded-lg object-cover border border-border/60"
                      />
                    ) : null}
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{row.title}</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          {row.courseType === 'VIDEO' ? 'Video Course' : row.courseType === 'PDF' ? 'PDF Course' : 'Regular'}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{row.category}</span>
                      </div>
                    </div>
                  </div>
                ),
              },
              { header: 'Level', accessor: 'level' },
              { header: 'Duration', accessor: 'duration' },
              { header: 'Seats', accessor: 'seats' },
              { header: 'Price', accessor: (row) => `৳${row.price.toLocaleString()}` },
              {
                header: 'Rating',
                accessor: (row) => <Badge variant="secondary">{row.rating.toFixed(1)} ★</Badge>,
              },
              {
                header: 'Actions',
                accessor: (row) => (
                  <div className="flex items-center gap-1.5">
                    <Button
                      render={<Link href={`/dashboard/teacher/courses/1/curriculum?id=${row.id}`} />}
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs border-primary/30 text-primary hover:bg-primary/10"
                    >
                      {row.courseType === 'VIDEO' ? (
                        <>
                          <Video className="size-3 mr-1" />
                          Upload Videos
                        </>
                      ) : row.courseType === 'PDF' ? (
                        <>
                          <FileText className="size-3 mr-1" />
                          Upload PDFs
                        </>
                      ) : (
                        <>
                          <BookOpen className="size-3 mr-1" />
                          Curriculum
                        </>
                      )}
                    </Button>
                    <Button
                      render={<Link href={`/dashboard/admin/courses/1/edit?id=${row.id}`} />}
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs"
                    >
                      <Pencil className="size-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-7 px-2 text-xs"
                      disabled={deletingId === row.id}
                      onClick={() => handleDelete(row)}
                    >
                      <Trash2 className="size-3 mr-1" />
                      {deletingId === row.id ? 'Deleting…' : 'Delete'}
                    </Button>
                  </div>
                ),
              },
            ]}
            data={courses}
          />
        )}
      </SectionCard>
    </div>
  )
}
