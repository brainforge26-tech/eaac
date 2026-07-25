'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, BellRing, Users, Video, Sparkles } from 'lucide-react'
import { getTeacherDashboard, type TeacherDashboardData } from '@/services'
import { MetricCard } from '@/components/dashboard/metric-card'
import { SectionCard } from '@/components/dashboard/section-card'
import { DataTable } from '@/components/dashboard/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

export default function TeacherDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<TeacherDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.id) return
    getTeacherDashboard(user.id)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [user?.id])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-semibold text-foreground">Teacher Overview</h1>
        <p className="text-sm text-muted-foreground">
          Keep your courses, students, and notices aligned with one streamlined view.
        </p>
      </div>

      {/* ── Video & Curriculum Upload Banner ── */}
      <div className="rounded-3xl border border-primary/30 bg-gradient-to-r from-primary/15 via-primary/5 to-background p-6 shadow-md">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-0.5 text-xs font-bold shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              NEW: High Quality Video Upload System
            </div>
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" />
              Upload Cloudinary Videos, YouTube Links & Create Sections
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Select any assigned course below to manage its modules, upload videos, and organize lessons for your students.
            </p>
          </div>

          <Button render={<Link href="/dashboard/teacher/courses" />} className="gap-2 font-bold shadow-md shrink-0">
            <Video className="h-4 w-4" />
            <span>Manage Video Lessons</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Assigned Courses" value={data.courses.length.toString()} description="Courses under your instruction" icon={BookOpen} trend="Active batches" />
        <MetricCard title="Total Students" value={data.totalStudents.toString()} description="Enrolled learners across your courses" icon={Users} trend="Across all courses" />
        <MetricCard title="Notices" value={data.notices.length.toString()} description="Latest center updates" icon={BellRing} trend="For teachers" />
      </div>

      <SectionCard title="My Courses" description="A quick glance at your teaching portfolio">
        {data.courses.length === 0 ? (
          <p className="text-sm text-muted-foreground">No courses assigned yet.</p>
        ) : (
          <DataTable
            columns={[
              { header: 'Course',   accessor: (row) => <span className="font-bold text-foreground">{row.title}</span> },
              { header: 'Category', accessor: 'category' },
              { header: 'Level',    accessor: 'level' },
              {
                header: 'Curriculum & Video Upload',
                accessor: (row) => (
                  <Button
                    render={<Link href={`/dashboard/teacher/courses/${row.id}/curriculum`} />}
                    size="sm"
                    variant="outline"
                    className="gap-1.5 font-semibold text-xs border-primary/30 hover:bg-primary/10"
                  >
                    <Video className="w-3.5 h-3.5 text-primary" />
                    <span>Upload Video / Lessons</span>
                  </Button>
                ),
              },
            ]}
            data={data.courses}
          />
        )}
      </SectionCard>

      <SectionCard title="Recent Notices" description="Messages relevant to teachers and staff">
        {data.notices.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notices yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {data.notices.map((notice) => (
              <div key={notice.id} className="rounded-2xl border border-border/60 bg-background/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-foreground">{notice.title}</p>
                  <Badge variant="secondary">{notice.category}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{notice.content}</p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
