'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Save, Video } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

import { getCourse, updateCourse, type ServerCourse } from '@/serverdata/courses'
import { SectionCard } from '@/components/dashboard/section-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RichTextEditor } from '@/components/ui/rich-text-editor'
import { CourseThumbnailUpload } from '@/components/courses/course-thumbnail-upload'

const editSchema = z.object({
  title: z.string().trim().min(3, 'Course title is required'),
  category: z.string().trim().min(1, 'Category is required'),
  courseType: z.enum(['REGULAR', 'VIDEO', 'PDF']).default('REGULAR'),
  thumbnail: z.string().optional(),
  duration: z.string().trim().min(1, 'Duration is required'),
  price: z.coerce.number().min(0, 'Price must be 0 or more'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  seats: z.coerce.number().min(1, 'Seats must be at least 1'),
  description: z.string().trim().min(10, 'Description is required'),
  teacherId: z.string().trim().optional(),
  popular: z.boolean().optional(),
})

type EditFormValues = z.infer<typeof editSchema>

function slugify(text: string) {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || `course-${Date.now().toString(36)}`
}

export default function EditCourseClient() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const paramId = typeof params?.id === 'string' ? params.id : ''
  const queryId = searchParams?.get('id') ?? ''
  const courseId = (paramId && paramId !== '1' ? paramId : queryId) || paramId

  const [course, setCourse] = useState<ServerCourse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema) as any,
  })

  useEffect(() => {
    if (!courseId) return
    setLoading(true)
    getCourse(courseId)
      .then((found) => {
        if (!found) {
          setError('Course not found')
          return
        }
        setCourse(found)
        reset({
          title: found.title,
          category: found.category,
          courseType: found.courseType ?? 'REGULAR',
          thumbnail: found.thumbnail ?? '',
          duration: found.duration,
          price: found.price,
          level: found.level,
          seats: found.seats,
          description: found.description,
          teacherId: found.teacherId ?? '',
          popular: found.popular ?? false,
        })
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [courseId, reset])

  async function onSubmit(values: EditFormValues) {
    if (!courseId) return
    try {
      await updateCourse(courseId, {
        title: values.title,
        slug: slugify(values.title),
        category: values.category,
        courseType: values.courseType,
        thumbnail: values.thumbnail || null,
        duration: values.duration,
        price: values.price,
        level: values.level,
        seats: values.seats,
        description: values.description,
        teacherId: values.teacherId || undefined,
        popular: values.popular,
      })
      toast.success('Course updated successfully')
      router.push('/dashboard/admin/courses')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update course')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="space-y-4 text-center py-12">
        <p className="text-destructive font-medium">{error ?? 'Course not found'}</p>
        <Button render={<Link href="/dashboard/admin/courses" />} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Courses
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border/60 bg-gradient-to-r from-primary/10 via-background to-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <BookOpen className="h-4 w-4" />
              Course Editor
            </div>
            <h1 className="font-display text-3xl font-semibold text-foreground">
              Edit Course: {course.title}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Update course details, price, instructor, and rich text curriculum description.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button render={<Link href={`/dashboard/teacher/courses/1/curriculum?id=${course.id}`} />} className="gap-2">
              <Video className="h-4 w-4" />
              <span>Upload / Manage Videos & PDFs</span>
            </Button>
            <Button render={<Link href="/dashboard/admin/courses" />} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Button>
          </div>
        </div>
      </div>

      <SectionCard title="Course Details" description="Fill in the updated information for this course.">
        <form onSubmit={handleSubmit(onSubmit as any)} className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="c-title" className="font-semibold">Course Title</Label>
            <Input id="c-title" placeholder="Advanced Web Development" {...register('title')} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="c-type" className="font-semibold">Course Type</Label>
              <select
                id="c-type"
                className="h-9 rounded-xl border border-input bg-background px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                {...register('courseType')}
              >
                <option value="REGULAR">Regular / Coaching</option>
                <option value="VIDEO">Video Course</option>
                <option value="PDF">PDF Course</option>
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-category" className="font-semibold">Category</Label>
              <Input id="c-category" placeholder="Web Development" {...register('category')} />
              {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-duration" className="font-semibold">Duration</Label>
              <Input id="c-duration" placeholder="4 months" {...register('duration')} />
              {errors.duration && <p className="text-sm text-destructive">{errors.duration.message}</p>}
            </div>
          </div>

          <Controller
            name="thumbnail"
            control={control}
            render={({ field }) => (
              <CourseThumbnailUpload
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
              />
            )}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="c-price" className="font-semibold">Price (৳)</Label>
              <Input id="c-price" type="number" min={0} placeholder="3500" {...register('price')} />
              {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-seats" className="font-semibold">Seats</Label>
              <Input id="c-seats" type="number" min={1} placeholder="25" {...register('seats')} />
              {errors.seats && <p className="text-sm text-destructive">{errors.seats.message}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-level" className="font-semibold">Level</Label>
              <select
                id="c-level"
                className="h-9 rounded-xl border border-input bg-background px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                {...register('level')}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              {errors.level && <p className="text-sm text-destructive">{errors.level.message}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="c-teacher" className="font-semibold">Teacher ID (optional)</Label>
            <Input id="c-teacher" placeholder="Teacher profile ID" {...register('teacherId')} />
          </div>

          <div className="grid gap-2">
            <Label className="font-semibold">Course Description & Syllabus (Rich Text Editor)</Label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Provide comprehensive details about topics covered, learning outcomes, requirements..."
                  minHeight="260px"
                />
              )}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl border border-border/80 bg-muted/20">
            <input
              id="c-popular"
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
              {...register('popular')}
            />
            <Label htmlFor="c-popular" className="font-medium cursor-pointer">
              Mark as Popular Course (Showcase on Homepage)
            </Label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/dashboard/admin/courses')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting} className="gap-2 font-bold shadow-sm">
              <Save className="h-4 w-4" />
              <span>{isSubmitting ? 'Saving Changes…' : 'Save & Back to Courses'}</span>
            </Button>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}
