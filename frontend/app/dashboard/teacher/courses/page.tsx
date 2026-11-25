'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getTeacherDashboard, type CourseWithTeacher } from '@/services'
import { SectionCard } from '@/components/dashboard/section-card'
import { DataTable } from '@/components/dashboard/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { BookOpen, Video } from 'lucide-react'

export default function TeacherCoursesPage() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<CourseWithTeacher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.id) return
    getTeacherDashboard(user.id)
      .then((d) => setCourses(d.courses))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [user?.id])

  return (
    <SectionCard title="আমার কোর্স ও ভিডিও লেসন" description="আপনার অ্যাসাইনকৃত কোর্সসমূহের জন্য ভিডিও আপলোড, ইউটিউব লেসন ও কারিকুলাম ম্যানেজ করুন।">
      {loading && <div className="space-y-3">{Array.from({length:3}).map((_,i)=><div key={i} className="h-12 animate-pulse rounded-xl bg-muted"/>)}</div>}
      {!loading && error && <p className="text-sm text-destructive">{error}</p>}
      {!loading && !error && courses.length === 0 && <p className="text-sm text-muted-foreground">No courses assigned yet.</p>}
      {!loading && !error && courses.length > 0 && (
        <DataTable
          columns={[
            { header: 'Course',   accessor: (row) => <span className="font-bold text-foreground">{row.title}</span> },
            { header: 'Category', accessor: 'category' },
            { header: 'Level',    accessor: 'level' },
            { header: 'Seats',    accessor: 'seats' },
            { header: 'Status',   accessor: () => <Badge variant="default">Live</Badge> },
            {
              header: 'Actions',
              accessor: (row) => (
                <Button render={<Link href={`/dashboard/teacher/courses/1/curriculum?id=${row.id}`} />} size="sm" variant="default" className="gap-1.5 font-bold text-xs shadow-xs">
                  <Video className="w-3.5 h-3.5" />
                  <span>ভিডিও ও লেসন আপলোড (Manage)</span>
                </Button>
              ),
            },
          ]}
          data={courses}
        />
      )}
    </SectionCard>
  )
}
