import LearnClient from './LearnClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function StudentCourseLearnPage() {
  return <LearnClient />
}
