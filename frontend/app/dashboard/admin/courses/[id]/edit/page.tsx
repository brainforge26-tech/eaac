import EditCourseClient from './EditCourseClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function AdminCourseEditPage() {
  return <EditCourseClient />
}
