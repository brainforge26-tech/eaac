'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { MessageSquare, SendIcon, Sparkles, X, MailCheck } from 'lucide-react'

import { sendContactEmail } from '@/serverdata/contact'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet'

const schema = z.object({
  name: z.string().trim().min(2, 'আপনার নাম লিখুন'),
  email: z.string().trim().email('সঠিক ইমেইল এড্রেস লিখুন'),
  subject: z.string().trim().min(3, 'বার্তার বিষয় লিখুন'),
  message: z.string().trim().min(5, 'কমপক্ষে ৫ টি অক্ষরে আপনার বার্তা টাইপ করুন'),
})

type FormValues = z.infer<typeof schema>

export function FloatingContactWidget() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      name: user?.name || '',
      email: user?.email || '',
      subject: '',
      message: '',
    },
  })

  const onSubmit = async (values: FormValues) => {
    try {
      await sendContactEmail({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
      })

      setSubmitted(true)
      toast.success('আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে! শীঘ্রই আপনার সাথে যোগাযোগ করা হবে।')

      setTimeout(() => {
        setSubmitted(false)
        setOpen(false)
        reset({
          name: user?.name || '',
          email: user?.email || '',
          subject: '',
          message: '',
        })
      }, 2000)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'মেসেজ পাঠাতে ব্যর্থ হয়েছে। পুনরায় চেষ্টা করুন।'
      )
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {/* Floating Trigger Button */}
      <SheetTrigger
        type="button"
        aria-label="Contact Support"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#146373] to-[#0d4652] px-4 py-3 text-white shadow-[0_8px_30px_rgba(20,99,115,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_40px_rgba(20,99,115,0.6)] focus:outline-none group cursor-pointer"
      >
        <div className="relative flex items-center justify-center">
          <MessageSquare className="size-5 transition-transform duration-300 group-hover:rotate-12" />
          <span className="absolute -top-1 -right-1 flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500"></span>
          </span>
        </div>
        <span className="text-xs font-semibold tracking-wide sm:text-sm">
          মেসেজ দিন
        </span>
      </SheetTrigger>

      {/* Slide-over Side Drawer Content */}
      <SheetContent side="right" className="w-full sm:max-w-md p-0 bg-background border-l border-border shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <SheetHeader className="bg-gradient-to-r from-[#146373] via-[#0d4652] to-[#146373] p-6 text-white space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white">
              <Sparkles className="inline size-3 mr-1" />
              দ্রুত সহায়তা
            </span>
          </div>
          <SheetTitle className="text-xl font-bold text-white">
            মেসেজ বা প্রশ্ন পাঠান
          </SheetTitle>
          <SheetDescription className="text-xs text-white/80">
            কোর্স, ভর্তি বা তথ্যের জন্য যেকোনো সময় সরাসরি মেসেজ দিন।
          </SheetDescription>
        </SheetHeader>

        {/* Drawer Body Form */}
        <div className="flex-1 overflow-y-auto p-6">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
              <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 animate-bounce">
                <MailCheck className="size-8" />
              </div>
              <h3 className="text-lg font-bold text-foreground">মেসেজ পাঠানো সম্পন্ন!</h3>
              <p className="text-xs text-muted-foreground max-w-xs">
                আপনার বার্তাটি গ্রহণ করা হয়েছে। আমরা দ্রুত আপনার ইমেইলে উত্তর জানিয়ে দেব।
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="fw-name" className="text-xs font-medium">
                  আপনার নাম (Full Name)
                </Label>
                <Input
                  id="fw-name"
                  placeholder="আপনার নাম লিখুন"
                  {...register('name')}
                  className="h-10 text-sm"
                />
                {errors.name && (
                  <p className="text-[11px] text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fw-email" className="text-xs font-medium">
                  ইমেইল এড্রেস (Email Address)
                </Label>
                <Input
                  id="fw-email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="h-10 text-sm"
                />
                {errors.email && (
                  <p className="text-[11px] text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fw-subject" className="text-xs font-medium">
                  বিষয় (Subject)
                </Label>
                <Input
                  id="fw-subject"
                  placeholder="যেমন: কোর্স বা ভর্তির ফি সংক্রান্ত"
                  {...register('subject')}
                  className="h-10 text-sm"
                />
                {errors.subject && (
                  <p className="text-[11px] text-destructive">{errors.subject.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fw-message" className="text-xs font-medium">
                  আপনার বার্তা (Message)
                </Label>
                <Textarea
                  id="fw-message"
                  placeholder="আপনার প্রশ্ন বা বিস্তারিত বার্তা টাইপ করুন..."
                  rows={4}
                  {...register('message')}
                  className="text-sm resize-none"
                />
                {errors.message && (
                  <p className="text-[11px] text-destructive">{errors.message.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-[#146373] hover:bg-[#0d4652] text-white gap-2 shadow-md h-11 text-sm font-semibold rounded-xl mt-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>পাঠানো হচ্ছে...</>
                ) : (
                  <>
                    <SendIcon className="size-4" />
                    বার্তা পাঠান (Send Message)
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
