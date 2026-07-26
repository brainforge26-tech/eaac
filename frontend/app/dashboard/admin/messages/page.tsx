'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Mail,
  Search,
  CheckCircle2,
  Trash2,
  Eye,
  RefreshCw,
  Inbox,
  Clock,
  User,
  AlertTriangle,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  getContactMessages,
  markContactMessageRead,
  deleteContactMessage,
  type ServerContactMessage,
} from '@/serverdata/contact'
import { SectionCard } from '@/components/dashboard/section-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ServerContactMessage[]>([])
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, unreadCount: 0 })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all')

  // Selected message for detail view modal
  const [selectedMessage, setSelectedMessage] = useState<ServerContactMessage | null>(null)
  
  // Delete confirmation modal state
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchMessages = useCallback(async () => {
    setLoading(true)
    try {
      const isReadParam =
        statusFilter === 'unread' ? false : statusFilter === 'read' ? true : undefined

      const result = await getContactMessages({
        page,
        limit: 10,
        searchTerm: searchTerm.trim() || undefined,
        isRead: isReadParam,
      })

      setMessages(result.data)
      setMeta(result.meta)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'মেসেজসমূহ লোড করতে ব্যর্থ হয়েছে')
    } finally {
      setLoading(false)
    }
  }, [page, searchTerm, statusFilter])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  const handleMarkAsRead = async (msg: ServerContactMessage) => {
    if (msg.isRead) return
    try {
      const updated = await markContactMessageRead(msg.id)
      setMessages((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, isRead: true } : item))
      )
      setMeta((prev) => ({
        ...prev,
        unreadCount: Math.max(0, prev.unreadCount - 1),
      }))
      if (selectedMessage?.id === msg.id) {
        setSelectedMessage({ ...selectedMessage, isRead: true })
      }
      toast.success('পঠিত হিসেবে চিহ্নিত করা হয়েছে')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে')
    }
  }

  const handleOpenDetail = (msg: ServerContactMessage) => {
    setSelectedMessage(msg)
    if (!msg.isRead) {
      handleMarkAsRead(msg)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    setIsDeleting(true)
    try {
      await deleteContactMessage(deletingId)
      toast.success('মেসেজটি সফলভাবে মুছে ফেলা হয়েছে')
      setDeletingId(null)
      if (selectedMessage?.id === deletingId) {
        setSelectedMessage(null)
      }
      fetchMessages()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'মুছে ফেলতে ব্যর্থ হয়েছে')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Banner Header */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-r from-primary/10 via-background to-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <Mail className="h-4 w-4" /> কন্টাক্ট মেসেজসমূহ
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              ইনবক্স ও কন্টাক্ট বার্তা
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              ওয়েবসাইট থেকে শিক্ষার্থীদের ও দর্শকদের পাঠানো সব বার্তা এখানে দেখতে ও পরিচালনা করতে পারবেন।
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end rounded-2xl border border-primary/20 bg-white px-4 py-2.5 shadow-sm">
              <span className="text-xs text-muted-foreground">অপঠিত মেসেজ</span>
              <span className="text-2xl font-bold text-primary">{meta.unreadCount}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={fetchMessages}
              disabled={loading}
              title="রিফ্রেশ করুন"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Section */}
      <SectionCard title="বার্তা তালিকা" description="খুঁজুন, ফিল্টার করুন এবং মেসেজ পরিচালনা করুন">
        {/* Filters and Search Toolbar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search bar */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="নাম বা ইমেইল দিয়ে খুঁজুন..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setPage(1)
              }}
              className="pl-9"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex rounded-xl border border-border bg-muted/40 p-1">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all')
                setPage(1)
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              সব ({meta.total})
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('unread')
                setPage(1)
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                statusFilter === 'unread'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              অপঠিত ({meta.unreadCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('read')
                setPage(1)
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                statusFilter === 'read'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              পঠিত
            </button>
          </div>
        </div>

        {/* Message Cards List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            মেসেজ লোড হচ্ছে...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Inbox className="size-7" />
            </div>
            <h3 className="font-display text-base font-semibold">কোনো মেসেজ পাওয়া যায়নি</h3>
            <p className="max-w-sm text-xs text-muted-foreground">
              {searchTerm
                ? 'আপনার সার্চ অনুযায়ী কোনো মেসেজ মেলেনি।'
                : 'বর্তমানে আপনার ইনবক্সে কোনো মেসেজ নেই।'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`group relative flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all hover:shadow-md sm:flex-row sm:items-center ${
                  !msg.isRead
                    ? 'border-primary/30 bg-primary/[0.02] shadow-xs'
                    : 'border-border/60 bg-white'
                }`}
              >
                <div className="flex flex-1 items-start gap-3">
                  <div
                    className={`mt-1 flex size-10 shrink-0 items-center justify-center rounded-xl ${
                      !msg.isRead
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Mail className="size-5" />
                  </div>

                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground text-sm sm:text-base">
                        {msg.fullName}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        &lt;{msg.email}&gt;
                      </span>
                      {!msg.isRead && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                          নতুন অপঠিত
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-medium text-foreground truncate">
                      {msg.subject}
                    </h4>

                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {msg.message}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-1">
                      <Clock className="size-3" />
                      <span>{new Date(msg.createdAt).toLocaleString('bn-BD')}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDetail(msg)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Eye className="size-3.5" />
                    দেখুন
                  </Button>

                  {!msg.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMarkAsRead(msg)}
                      title="পঠিত হিসেবে চিহ্নিত করুন"
                      className="h-8 text-xs text-primary hover:bg-primary/10 hover:text-primary"
                    >
                      <CheckCircle2 className="size-3.5" />
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingId(msg.id)}
                    title="মুছে ফেলুন"
                    className="h-8 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {meta.total > 10 && (
          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t pt-4 sm:flex-row">
            <span className="text-xs text-muted-foreground">
              মোট {meta.total} টি মেসেজের মধ্যে {(meta.page - 1) * 10 + 1} -{' '}
              {Math.min(meta.page * 10, meta.total)} টি দেখানো হচ্ছে
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={meta.page <= 1 || loading}
              >
                পূর্ববর্তী
              </Button>
              <span className="px-2 text-xs font-medium">
                পৃষ্ঠা {meta.page} / {Math.ceil(meta.total / 10)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={meta.page >= Math.ceil(meta.total / 10) || loading}
              >
                পরবর্তী
              </Button>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Message Detail Modal */}
      <Dialog
        open={!!selectedMessage}
        onOpenChange={(open) => {
          if (!open) setSelectedMessage(null)
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Mail className="size-5 text-primary" />
              মেসেজের বিস্তারিত
            </DialogTitle>
            <DialogDescription>
              প্রেরকের তথ্য ও সম্পূর্ণ বার্তা নিচে দেয়া হলো।
            </DialogDescription>
          </DialogHeader>

          {selectedMessage && (
            <div className="space-y-4 pt-2">
              <div className="rounded-2xl border bg-muted/30 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">প্রেরক:</span>
                    <h4 className="font-semibold text-foreground text-base">
                      {selectedMessage.fullName}
                    </h4>
                    <p className="text-xs text-primary font-mono">{selectedMessage.email}</p>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {new Date(selectedMessage.createdAt).toLocaleString('bn-BD')}
                  </span>
                </div>

                <div className="border-t border-border/60 pt-2">
                  <span className="text-xs font-medium text-muted-foreground">বিষয়:</span>
                  <p className="font-medium text-foreground text-sm">{selectedMessage.subject}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">বার্তা / Message:</span>
                <div className="rounded-2xl border bg-white p-4 text-sm text-foreground leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {selectedMessage.message}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const mailto = `mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(
                      selectedMessage.subject
                    )}`
                    window.open(mailto, '_blank')
                  }}
                >
                  ইমেইলে উত্তর দিন (Reply)
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setDeletingId(selectedMessage.id)
                  }}
                >
                  <Trash2 className="size-4 mr-1.5" />
                  মুছে ফেলুন
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={!!deletingId}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="size-5" />
              মেসেজ মুছে ফেলার নিশ্চিতকরণ
            </DialogTitle>
            <DialogDescription>
              আপনি কি নিশ্চিত যে এই কন্টাক্ট মেসেজটি স্থায়ীভাবে মুছে ফেলতে চান? এটি আর পুনরুদ্ধার করা যাবে না।
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeletingId(null)}
              disabled={isDeleting}
            >
              বাতিল
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'মুছে ফেলা হচ্ছে...' : 'হ্যাঁ, মুছে ফেলুন'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
