import { Suspense } from 'react'
import LearnClient from './LearnClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function StudentCourseLearnPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading course player…</div>}>
      <LearnClient />
    </Suspense>
  )
}
