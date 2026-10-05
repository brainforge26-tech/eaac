import MessageDetailClient from './MessageDetailClient'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function AdminMessageDetailPage() {
  return <MessageDetailClient />
}
