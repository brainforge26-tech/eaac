import { apiGet, apiPost, apiPatch, apiDelete } from './api'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ContactPayload {
  name?: string
  fullName?: string
  phone?: string
  email?: string
  subject?: string
  message: string
}

export interface ServerContactReply {
  id: string
  contactMessageId: string
  senderName: string
  senderEmail: string
  replySubject: string
  replyBody: string
  createdAt: string
}

export type ContactMessageStatus = 'PENDING' | 'REPLIED'

export interface ServerContactMessage {
  id: string
  fullName: string
  phone?: string | null
  email?: string | null
  subject?: string | null
  message: string
  isRead: boolean
  status: ContactMessageStatus
  repliedAt?: string | null
  createdAt: string
  updatedAt: string
  replies?: ServerContactReply[]
}

export interface ContactMessagesResult {
  data: ServerContactMessage[]
  meta: {
    page: number
    limit: number
    total: number
    unreadCount: number
  }
}

export interface ReplyPayload {
  replySubject: string
  replyBody: string
}

// ─── API calls ────────────────────────────────────────────────────────────────

/**
 * POST /api/contact
 * Sends a contact form message.
 */
export async function sendContactEmail(payload: ContactPayload): Promise<void> {
  await apiPost<null>('/contact', {
    fullName: payload.fullName || payload.name,
    phone: payload.phone,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
  })
}

/**
 * GET /api/contact — ADMIN only.
 */
export async function getContactMessages(params: {
  page?: number
  limit?: number
  searchTerm?: string
  isRead?: boolean
  status?: ContactMessageStatus
} = {}): Promise<ContactMessagesResult> {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.set('page', String(params.page))
  if (params.limit) queryParams.set('limit', String(params.limit))
  if (params.searchTerm) queryParams.set('searchTerm', params.searchTerm)
  if (params.isRead !== undefined) queryParams.set('isRead', String(params.isRead))
  if (params.status) queryParams.set('status', params.status)

  const query = queryParams.toString()
  const res = await apiGet<ServerContactMessage[]>(`/contact${query ? `?${query}` : ''}`)

  return {
    data: res.data ?? [],
    meta: (res.meta as any) ?? { page: 1, limit: 10, total: 0, unreadCount: 0 },
  }
}

/**
 * GET /api/contact/unread-count — ADMIN only.
 */
export async function getUnreadMessageCount(): Promise<number> {
  const res = await apiGet<{ unreadCount: number }>('/contact/unread-count')
  return res.data?.unreadCount ?? 0
}

/**
 * GET /api/contact/:id — ADMIN only.
 */
export async function getContactMessage(id: string): Promise<ServerContactMessage> {
  const res = await apiGet<ServerContactMessage>(`/contact/${id}`)
  return res.data
}

/**
 * POST /api/contact/:id/reply — ADMIN only.
 */
export async function replyToContactMessage(
  id: string,
  payload: ReplyPayload
): Promise<{ message: ServerContactMessage; reply: ServerContactReply }> {
  const res = await apiPost<{ message: ServerContactMessage; reply: ServerContactReply }>(
    `/contact/${id}/reply`,
    payload
  )
  return res.data
}

/**
 * PATCH /api/contact/:id/read — ADMIN only.
 */
export async function markContactMessageRead(id: string): Promise<ServerContactMessage> {
  const res = await apiPatch<ServerContactMessage>(`/contact/${id}/read`, {})
  return res.data
}

/**
 * DELETE /api/contact/:id — ADMIN only.
 */
export async function deleteContactMessage(id: string): Promise<void> {
  await apiDelete<null>(`/contact/${id}`)
}
