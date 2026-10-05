import { Suspense } from 'react'
import EnrollClient from './EnrollClient'

export function generateStaticParams() {
  return [{ slug: 'course' }]
}

export default function EnrollPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading enrollment...</div>}>
      <EnrollClient />
    </Suspense>
  )
}
