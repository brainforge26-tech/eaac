import TeacherCurriculumClient from './TeacherCurriculumClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function TeacherCourseCurriculumPage() {
  return <TeacherCurriculumClient />
}
