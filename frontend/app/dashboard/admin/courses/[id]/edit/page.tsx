import { Suspense } from 'react'
import EditCourseClient from './EditCourseClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function AdminCourseEditPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading course editor…</div>}>
      <EditCourseClient />
    </Suspense>
  )
}
