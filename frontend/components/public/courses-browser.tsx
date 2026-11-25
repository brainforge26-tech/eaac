'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CourseCard } from '@/components/cards/course-card'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { SearchIcon, BookXIcon, Layers, BookOpen, Video, FileText } from 'lucide-react'
import { getCourses, type ServerCourse, type CourseType } from '@/serverdata/courses'

const COURSE_TYPE_TABS: { value: 'ALL' | CourseType; label: string; icon: any }[] = [
  { value: 'ALL', label: 'সকল কোর্স', icon: Layers },
  { value: 'REGULAR', label: 'নিয়মিত কোর্স', icon: BookOpen },
  { value: 'VIDEO', label: 'ভিডিও কোর্স', icon: Video },
  { value: 'PDF', label: 'পিডিএফ কোর্স', icon: FileText },
]

export function CoursesBrowser() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const rawType = searchParams?.get('type')?.toUpperCase()
  const initialType: 'ALL' | CourseType =
    rawType === 'REGULAR' || rawType === 'VIDEO' || rawType === 'PDF' ? rawType : 'ALL'

  const [courses, setCourses] = useState<ServerCourse[]>([])
  const [categories, setCategories] = useState<string[]>(['All'])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [courseType, setCourseType] = useState<'ALL' | CourseType>(initialType)

  useEffect(() => {
    setCourseType(initialType)
  }, [initialType])

  useEffect(() => {
    getCourses({ limit: 100 })
      .then(({ data }) => {
        setCourses(data)
        // Build unique category list from results
        const unique = Array.from(new Set(data.map((c) => c.category)))
        setCategories(['All', ...unique])
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load courses'))
      .finally(() => setLoading(false))
  }, [])

  const handleTypeChange = (nextType: 'ALL' | CourseType) => {
    setCourseType(nextType)
    if (nextType === 'ALL') {
      router.replace('/courses', { scroll: false })
    } else {
      router.replace(`/courses?type=${nextType}`, { scroll: false })
    }
  }

  const filtered = useMemo(() => {
    return courses.filter((course) => {
      const matchesQuery =
        course.title.toLowerCase().includes(query.toLowerCase()) ||
        course.description.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'All' || course.category === category
      const cType = course.courseType ?? 'REGULAR'
      const matchesType = courseType === 'ALL' || cType === courseType
      return matchesQuery && matchesCategory && matchesType
    })
  }, [courses, query, category, courseType])

  return (
    <div className="flex flex-col gap-6">
      {/* Course Type Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border/60 pb-4">
        {COURSE_TYPE_TABS.map((tab) => {
          const TabIcon = tab.icon
          const active = courseType === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleTypeChange(tab.value)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#146373] text-white shadow-sm'
                  : 'bg-[#EAF2F4]/70 text-[#0F5D73] hover:bg-[#EAF2F4]'
              }`}
            >
              <TabIcon className="size-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <ToggleGroup
          value={[category]}
          onValueChange={(value) => setCategory(value[0] ?? 'All')}
          className="flex-wrap"
        >
          {categories.map((cat) => (
            <ToggleGroupItem key={cat} value={cat}>
              {cat}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      )}

      {!loading && error && (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><BookXIcon /></EmptyMedia>
            <EmptyTitle>Could not load courses</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {!loading && !error && filtered.length === 0 && (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><BookXIcon /></EmptyMedia>
            <EmptyTitle>No courses found</EmptyTitle>
            <EmptyDescription>
              Try adjusting your search or filter to find what you are looking for.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={{ ...course, teacher: undefined }} />
          ))}
        </div>
      )}
    </div>
  )
}
