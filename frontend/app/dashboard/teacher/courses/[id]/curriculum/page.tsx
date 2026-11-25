import { Suspense } from 'react'
import TeacherCurriculumClient from './TeacherCurriculumClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function TeacherCourseCurriculumPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading curriculum builder…</div>}>
      <TeacherCurriculumClient />
    </Suspense>
  )
}
