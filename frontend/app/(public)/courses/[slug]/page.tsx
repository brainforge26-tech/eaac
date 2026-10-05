import { Suspense } from 'react'
import CourseDetailClient from './CourseDetailClient'

export function generateStaticParams() {
  return [{ slug: 'course' }]
}

export default function CourseDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading course details...</div>}>
      <CourseDetailClient />
    </Suspense>
  )
}
