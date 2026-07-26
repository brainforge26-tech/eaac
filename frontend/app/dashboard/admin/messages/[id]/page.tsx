'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Mail,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  History,
  Trash2,
  User,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  getContactMessage,
  replyToContactMessage,
  deleteContactMessage,
  type ServerContactMessage,
} from '@/serverdata/contact'
import { SectionCard } from '@/components/dashboard/section-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RichTextEditor } from '@/components/ui/rich-text-editor'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

export default function AdminMessageDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params?.id === 'string' ? params.id : ''

  const [message, setMessage] = useState<ServerContactMessage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Reply Form state
  const [replySubject, setReplySubject] = useState('')
  const [replyBody, setReplyBody] = useState('')
  const [sendingReply, setSendingReply] = useState(false)

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const data = await getContactMessage(id)
      setMessage(data)
      setReplySubject(`Re: ${data.subject}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'মেসেজের তথ্য লোড করা সম্ভব হয়নি')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!replySubject.trim()) {
      toast.error('অনুগ্রহ করে সাবজেক্ট ফিল্ডটি পূরণ করুন')
      return
    }

    // Stripped text check for rich text editor
    const strippedBody = replyBody.replace(/<[^>]*>?/gm, '').trim()
    if (!strippedBody) {
      toast.error('অনুগ্রহ করে আপনার রিপ্লাই বার্তাটি লিখুন')
      return
    }

    setSendingReply(true)
    try {
      const res = await replyToContactMessage(id, {
        replySubject: replySubject.trim(),
        replyBody,
      })

      toast.success('ইমেইল সফলভাবে পাঠানো হয়েছে!')
      setMessage(res.message)
      setReplyBody('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ইমেইল পাঠাতে ব্যর্থ হয়েছে')
    } finally {
      setSendingReply(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteContactMessage(id)
      toast.success('মেসেজটি সফলভাবে মুছে ফেলা হয়েছে')
      router.push('/dashboard/admin/messages')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'মুছে ফেলতে ব্যর্থ হয়েছে')
    } finally {
      setIsDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center text-sm text-muted-foreground">
          মেসেজের তথ্য লোড হচ্ছে...
        </div>
      </div>
    )
  }

  if (error || !message) {
    return (
      <div className="space-y-6">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> পিছে যান
        </Button>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertCircle className="mb-2 size-10 text-destructive" />
          <h2 className="text-lg font-semibold">মেসেজ পাওয়া যায়নি</h2>
          <p className="text-xs text-muted-foreground">{error || 'রিকোয়েস্ট করা বার্তাটি পাওয়া যায়নি।'}</p>
        </div>
      </div>
    )
  }

  const isReplied = message.status === 'REPLIED'

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-r from-primary/10 via-background to-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-full text-xs"
                onClick={() => router.push('/dashboard/admin/messages')}
              >
                <ArrowLeft className="mr-1.5 size-3.5" />
                মেসেজ তালিকায় ফিরুন
              </Button>

              {isReplied ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="size-3.5" /> উত্তর দেওয়া হয়েছে (REPLIED)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  <Clock className="size-3.5" /> অপেক্ষমাণ (PENDING)
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              {message.subject}
            </h1>
          </div>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
            className="self-start md:self-auto gap-1.5 text-xs"
          >
            <Trash2 className="size-4" />
            মুছে ফেলুন
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Original Message Details */}
        <div className="space-y-6 lg:col-span-7">
          <SectionCard
            title="মূল বার্তা (Original Message)"
            description={`পাঠানোর সময়: ${new Date(message.createdAt).toLocaleString('bn-BD')}`}
          >
            <div className="space-y-4">
              {/* Sender Details Box */}
              <div className="rounded-2xl border border-primary/20 bg-primary/[0.02] p-4 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-white font-bold text-sm">
                    {message.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-base leading-tight">
                      {message.fullName}
                    </h3>
                    <a
                      href={`mailto:${message.email}`}
                      className="text-xs text-primary font-mono hover:underline inline-flex items-center gap-1"
                    >
                      <Mail className="size-3" />
                      {message.email}
                    </a>
                  </div>
                </div>

                <div className="border-t border-border/50 pt-2 text-xs text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
                  <span>বিষয়: <strong className="text-foreground">{message.subject}</strong></span>
                  <span>তারিখ: <strong className="text-foreground">{new Date(message.createdAt).toLocaleString('bn-BD')}</strong></span>
                </div>
              </div>

              {/* Original Message Text */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">বার্তার বিবরণ:</span>
                <div className="rounded-2xl border bg-white p-5 text-sm text-foreground leading-relaxed whitespace-pre-wrap min-h-[160px]">
                  {message.message}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Reply History Timeline Section */}
          {message.replies && message.replies.length > 0 && (
            <SectionCard
              title={`উত্তর প্রদানের ইতিহাস (${message.replies.length})`}
              description="পূর্বে পাঠানো সমস্ত ইমেইল রিপ্লাইয়ের তালিকা"
            >
              <div className="space-y-4">
                {message.replies.map((reply, idx) => (
                  <div
                    key={reply.id}
                    className="relative pl-6 border-l-2 border-primary/30 space-y-2"
                  >
                    <div className="absolute -left-[9px] top-0 flex size-4 items-center justify-center rounded-full bg-primary text-white">
                      <History className="size-2.5" />
                    </div>

                    <div className="rounded-2xl border border-border/60 bg-white p-4 shadow-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{reply.senderName}</span>
                          <span className="text-muted-foreground font-mono">({reply.senderEmail})</span>
                        </div>
                        <span className="text-muted-foreground">
                          {new Date(reply.createdAt).toLocaleString('bn-BD')}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-primary">
                        বিষয়: {reply.replySubject}
                      </div>

                      <div
                        className="text-xs text-foreground leading-relaxed prose max-w-none prose-sm"
                        dangerouslySetInnerHTML={{ __html: reply.replyBody }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>

        {/* Right Column: Rich Text Reply Editor */}
        <div className="space-y-6 lg:col-span-5">
          <SectionCard
            title="ইমেইল উত্তর লিখুন (Internal Reply)"
            description="এডমিন প্যানেল থেকেই সরাসরি ইউজারের ইমেইলে উত্তর পাঠান।"
          >
            <form onSubmit={handleSendReply} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reply-to">প্রাপক ইমেইল (To)</Label>
                <Input id="reply-to" value={message.email || ''} disabled className="bg-muted/50 font-mono text-xs" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reply-subject">ইমেইল বিষয় (Subject)</Label>
                <Input
                  id="reply-subject"
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  placeholder="ইমেইলের বিষয় লিখুন..."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>রিপ্লাই বার্তা (Reply Message Body)</Label>
                <RichTextEditor
                  value={replyBody}
                  onChange={setReplyBody}
                  placeholder="এখানে আপনার উত্তর টাইপ করুন (Bold, Lists, Colors, Links ইত্যাদি যুক্ত করতে পারবেন)..."
                  minHeight="220px"
                />
              </div>

              <Button
                type="submit"
                className="w-full gap-2 shadow-sm"
                disabled={sendingReply}
              >
                {sendingReply ? (
                  <>ইমেইল পাঠানো হচ্ছে...</>
                ) : (
                  <>
                    <Send className="size-4" />
                    ইমেইল উত্তর পাঠান (Send Email Reply)
                  </>
                )}
              </Button>
            </form>
          </SectionCard>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">মেসেজ মুছে ফেলুন</DialogTitle>
            <DialogDescription>
              আপনি কি নিশ্চিত যে এই কন্টাক্ট মেসেজটি স্থায়ীভাবে মুছে ফেলতে চান? এটি আর ফেরত পাওয়া যাবে না।
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)} disabled={isDeleting}>
              বাতিল
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'মুছে ফেলা হচ্ছে...' : 'হ্যাঁ, মুছে ফেলুন'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
