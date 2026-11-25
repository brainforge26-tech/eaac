'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { RichTextEditor } from '@/components/ui/rich-text-editor'

import { createStudent } from '@/serverdata/students'
import { createCourse } from '@/serverdata/courses'
import { getTeachers, type ServerTeacher } from '@/serverdata/teachers'
import { createNotice } from '@/serverdata/notices'
import { uploadAvatarToCloudinary } from '@/serverdata/avatar-upload'
import { AvatarUpload } from '@/components/ui/image-upload'
import { CourseThumbnailUpload } from '@/components/courses/course-thumbnail-upload'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

// ─────────────────────────────────────────────────────────────────────────────
// Student Registration Form
// POST /api/students — ADMIN only
// ─────────────────────────────────────────────────────────────────────────────

const studentSchema = z.object({
  name: z.string().trim().min(3, 'Full name is required.'),
  email: z.string().trim().email('A valid email is required.'),
  password: z.string().min(4, 'Password must be at least 4 characters.'),
  phone: z.string().trim().min(8, 'Phone number is required.'),
  guardian: z.string().trim().min(2, 'Guardian name is required.'),
  address: z.string().trim().min(4, 'Address is required.'),
  className: z.string().trim().optional(),
  schoolName: z.string().trim().optional(),
  status: z.enum(['active', 'inactive']),
})

type StudentFormValues = z.infer<typeof studentSchema>

export function StudentRegistrationForm() {
  const router = useRouter()
  const avatarFileRef = useRef<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      guardian: '',
      address: '',
      className: '',
      schoolName: '',
      status: 'active',
    },
  })

  const isBusy = isSubmitting || uploading

  async function onSubmit(values: StudentFormValues) {
    setUploading(true)
    try {
      let avatarUrl: string | undefined
      if (avatarFileRef.current) {
        avatarUrl = await uploadAvatarToCloudinary(avatarFileRef.current)
      }

      await createStudent({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        guardian: values.guardian,
        address: values.address,
        className: values.className,
        schoolName: values.schoolName,
        status: values.status,
        avatar: avatarUrl,
      })
      toast.success('Student registered successfully')
      reset()
      avatarFileRef.current = null
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
      setAvatarPreview(null)
      router.push('/dashboard/admin/students')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to register student')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="grid gap-4">
      {/* ── Avatar ── */}
      <div className="grid gap-2">
        <Label>Profile Picture <span className="text-muted-foreground">(optional)</span></Label>
        <AvatarUpload
          existingUrl={avatarPreview}
          uploading={uploading}
          disabled={isBusy}
          onFileSelect={(file) => {
            avatarFileRef.current = file
            if (avatarPreview) URL.revokeObjectURL(avatarPreview)
            setAvatarPreview(URL.createObjectURL(file))
          }}
          onClear={() => {
            avatarFileRef.current = null
            if (avatarPreview) URL.revokeObjectURL(avatarPreview)
            setAvatarPreview(null)
          }}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="student-name">Full name</Label>
        <Input id="student-name" placeholder="Nadia Rahman" {...register('name')} disabled={isBusy} />
        {errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="student-email">Email</Label>
        <Input id="student-email" type="email" placeholder="student@email.com" {...register('email')} disabled={isBusy} />
        {errors.email ? <p className="text-sm text-destructive">{errors.email.message}</p> : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="student-password">Password</Label>
        <Input id="student-password" type="password" placeholder="••••••••" {...register('password')} disabled={isBusy} />
        {errors.password ? <p className="text-sm text-destructive">{errors.password.message}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="student-phone">Phone</Label>
          <Input id="student-phone" placeholder="01XXXXXXXXX" {...register('phone')} disabled={isBusy} />
          {errors.phone ? <p className="text-sm text-destructive">{errors.phone.message}</p> : null}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="student-status">Status</Label>
          <select
            id="student-status"
            className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            {...register('status')}
            disabled={isBusy}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="student-class">Class <span className="text-muted-foreground text-xs">(e.g. Class 10, HSC 1st Year)</span></Label>
          <Input id="student-class" placeholder="e.g. Class 10 / HSC 2nd Year" {...register('className')} disabled={isBusy} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="student-school">School / College Name <span className="text-muted-foreground text-xs">(optional)</span></Label>
          <Input id="student-school" placeholder="e.g. Dhaka Residential Model College" {...register('schoolName')} disabled={isBusy} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="student-guardian">Guardian</Label>
        <Input id="student-guardian" placeholder="Parent / Guardian name" {...register('guardian')} disabled={isBusy} />
        {errors.guardian ? <p className="text-sm text-destructive">{errors.guardian.message}</p> : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="student-address">Address</Label>
        <Textarea id="student-address" placeholder="Student address" {...register('address')} disabled={isBusy} />
        {errors.address ? <p className="text-sm text-destructive">{errors.address.message}</p> : null}
      </div>

      <Button type="submit" disabled={isBusy}>
        {uploading ? 'Uploading photo…' : isSubmitting ? 'Registering…' : 'Register Student'}
      </Button>
    </form>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Course Registration Form
// POST /api/courses — ADMIN only
// ─────────────────────────────────────────────────────────────────────────────

const courseSchema = z.object({
  title: z.string().trim().min(3, 'Course title is required.'),
  category: z.string().trim().min(2, 'Category is required.'),
  courseType: z.enum(['REGULAR', 'VIDEO', 'PDF']).default('REGULAR'),
  thumbnail: z.string().optional(),
  duration: z.string().trim().min(2, 'Duration is required.'),
  price: z.coerce.number().min(0, 'Price is required.'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  seats: z.coerce.number().min(1, 'Seats are required.'),
  description: z.string().trim().min(10, 'Add a short description.'),
  teacherId: z.string().trim().optional(),
})

type CourseFormValues = z.infer<typeof courseSchema>

function slugify(text: string) {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || `course-${Date.now().toString(36)}`
}

export function CourseRegistrationForm() {
  const router = useRouter()
  const [teachers, setTeachers] = useState<ServerTeacher[]>([])

  useEffect(() => {
    getTeachers({ limit: 100 })
      .then(({ data }) => setTeachers(data))
      .catch(() => {})
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema) as any,
    defaultValues: {
      title: '',
      category: '',
      courseType: 'REGULAR',
      thumbnail: '',
      duration: '',
      price: 0,
      level: 'Beginner',
      seats: 30,
      description: '',
      teacherId: '',
    },
  })

  const selectedCourseType = watch('courseType')

  async function onSubmit(values: CourseFormValues) {
    try {
      const created = await createCourse({
        title: values.title,
        slug: slugify(values.title),
        category: values.category,
        courseType: values.courseType,
        thumbnail: values.thumbnail || null,
        duration: values.duration,
        price: values.price,
        level: values.level,
        seats: values.courseType === 'REGULAR' ? values.seats : 999,
        description: values.description,
        teacherId: values.teacherId || undefined,
      })
      reset()
      if (values.courseType === 'VIDEO' || values.courseType === 'PDF') {
        toast.success('Course created! Now upload your videos or PDFs.')
        router.push(`/dashboard/teacher/courses/1/curriculum?id=${created.id}`)
      } else {
        toast.success('Course created successfully')
        router.push('/dashboard/admin/courses')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create course')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="course-title">Course title</Label>
        <Input id="course-title" placeholder="Advanced Web Design" {...register('title')} />
        {errors.title ? <p className="text-sm text-destructive">{errors.title.message}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="course-type">Course Type</Label>
          <select
            id="course-type"
            className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            {...register('courseType')}
          >
            <option value="REGULAR">Regular / Coaching Course</option>
            <option value="VIDEO">Video Course (Sell Recorded Classes)</option>
            <option value="PDF">PDF Course (Sell Notes / eBooks)</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="course-category">Category</Label>
          <Input id="course-category" placeholder="UI / UX or Academic" {...register('category')} />
          {errors.category ? <p className="text-sm text-destructive">{errors.category.message}</p> : null}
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

      <div className="grid gap-2">
        <Label htmlFor="course-duration">
          {selectedCourseType === 'VIDEO'
            ? 'Course Length / Access (e.g. 20 Videos · Lifetime)'
            : selectedCourseType === 'PDF'
              ? 'Content Scope (e.g. 120 Pages · Lifetime)'
              : 'Duration'}
        </Label>
        <Input
          id="course-duration"
          placeholder={
            selectedCourseType === 'VIDEO'
              ? '15 Videos / Lifetime Access'
              : selectedCourseType === 'PDF'
                ? '5 PDF Modules / Lifetime'
                : '8 weeks'
          }
          {...register('duration')}
        />
        {errors.duration ? <p className="text-sm text-destructive">{errors.duration.message}</p> : null}
      </div>

      <div className={`grid gap-4 ${selectedCourseType === 'REGULAR' ? 'sm:grid-cols-2' : ''}`}>
        <div className="grid gap-2">
          <Label htmlFor="course-price">Price (৳) — Put 0 for Free</Label>
          <Input id="course-price" type="number" min={0} placeholder="1500" {...register('price')} />
          {errors.price ? <p className="text-sm text-destructive">{errors.price.message}</p> : null}
        </div>
        {selectedCourseType === 'REGULAR' && (
          <div className="grid gap-2">
            <Label htmlFor="course-seat">Seats</Label>
            <Input id="course-seat" type="number" min={1} placeholder="25" {...register('seats')} />
            {errors.seats ? <p className="text-sm text-destructive">{errors.seats.message}</p> : null}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="course-level">Level</Label>
          <select
            id="course-level"
            className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            {...register('level')}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          {errors.level ? <p className="text-sm text-destructive">{errors.level.message}</p> : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="course-teacher">Instructor (optional)</Label>
          <select
            id="course-teacher"
            className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            {...register('teacherId')}
          >
            <option value="">-- Select Instructor --</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.user?.name ?? 'Teacher'} ({t.subject})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Description (Rich Text Editor)</Label>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <RichTextEditor
              value={field.value}
              onChange={field.onChange}
              placeholder="Describe the program outcome, syllabus, and expectations..."
            />
          )}
        />
        {errors.description ? <p className="text-sm text-destructive">{errors.description.message}</p> : null}
      </div>

      <Button type="submit" disabled={isSubmitting} className="h-11 font-semibold">
        {isSubmitting
          ? 'Creating…'
          : selectedCourseType === 'VIDEO'
            ? 'Create Course & Upload Videos →'
            : selectedCourseType === 'PDF'
              ? 'Create Course & Upload PDFs →'
              : 'Create Course'}
      </Button>
    </form>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Notice Registration Form
// POST /api/notices — ADMIN only
// ─────────────────────────────────────────────────────────────────────────────

const noticeSchema = z.object({
  title: z.string().trim().min(3, 'Notice title is required.'),
  content: z.string().trim().min(8, 'Notice content is required.'),
  category: z.enum(['general', 'academic', 'exam', 'holiday', 'event']),
  audience: z.enum(['all', 'students', 'teachers', 'parents']),
})

type NoticeFormValues = z.infer<typeof noticeSchema>

export function NoticeRegistrationForm() {
  const router = useRouter()
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      title: '',
      content: '',
      category: 'general',
      audience: 'all',
    },
  })

  async function onSubmit(values: NoticeFormValues) {
    try {
      await createNotice({
        title: values.title,
        content: values.content,
        category: values.category,
        audience: values.audience,
        author: user?.name ?? 'Admin',
        date: new Date().toISOString(),
      })
      toast.success('Notice published successfully')
      reset()
      router.push('/dashboard/admin/notices')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish notice')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="notice-title">Title</Label>
        <Input id="notice-title" placeholder="Exam schedule updated" {...register('title')} />
        {errors.title ? <p className="text-sm text-destructive">{errors.title.message}</p> : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="notice-content">Content</Label>
        <Textarea
          id="notice-content"
          placeholder="Describe the update in a concise but informative way."
          rows={4}
          {...register('content')}
        />
        {errors.content ? <p className="text-sm text-destructive">{errors.content.message}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="notice-category">Category</Label>
          <select
            id="notice-category"
            className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            {...register('category')}
          >
            <option value="general">General</option>
            <option value="academic">Academic</option>
            <option value="exam">Exam</option>
            <option value="holiday">Holiday</option>
            <option value="event">Event</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notice-audience">Audience</Label>
          <select
            id="notice-audience"
            className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            {...register('audience')}
          >
            <option value="all">All</option>
            <option value="students">Students</option>
            <option value="teachers">Teachers</option>
            <option value="parents">Parents</option>
          </select>
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Publishing…' : 'Publish Notice'}
      </Button>
    </form>
  )
}

