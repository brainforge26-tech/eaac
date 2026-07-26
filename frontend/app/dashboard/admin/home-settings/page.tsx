'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Save,
  Video,
  Target,
  Compass,
  Play,
  RefreshCw,
  Image as ImageIcon,
  Upload,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  getHomeSettings,
  updateHomeSettings,
} from '@/serverdata/home-settings'
import { uploadImageToCloudinary } from '@/serverdata/avatar-upload'
import { getEmbedYoutubeUrl, getYoutubeVideoId } from '@/components/public/home/about-video-section'
import { SectionCard } from '@/components/dashboard/section-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export default function AdminHomeSettingsPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  // Form states
  const [aboutTitle, setAboutTitle] = useState('')
  const [aboutSubtitle, setAboutSubtitle] = useState('')
  const [aboutDescription, setAboutDescription] = useState('')
  const [mission, setMission] = useState('')
  const [vision, setVision] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [videoThumbnail, setVideoThumbnail] = useState('')

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const data = await getHomeSettings()
        setAboutTitle(data.aboutTitle || '')
        setAboutSubtitle(data.aboutSubtitle || '')
        setAboutDescription(data.aboutDescription || '')
        setMission(data.mission || '')
        setVision(data.vision || '')
        setYoutubeUrl(data.youtubeUrl || '')
        setVideoThumbnail(data.videoThumbnail || '')
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'হোম পেজ সেটিংস লোড করতে ব্যর্থ হয়েছে')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleThumbnailFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('অনুগ্রহ করে ছবি নির্বাচন করুন (JPG, PNG, WebP ইত্যাদি)')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('ছবি সাইজ ১০ মেগাবাইটের কম হতে হবে')
      return
    }

    setUploadingImage(true)
    const toastId = toast.loading('থাম্বনেল ছবি আপলোড হচ্ছে...')

    try {
      const uploadedUrl = await uploadImageToCloudinary(file, 'video-thumbnails')
      setVideoThumbnail(uploadedUrl)
      toast.success('থাম্বনেল ছবি সফলভাবে আপলোড হয়েছে!', { id: toastId })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ছবি আপলোড করতে ব্যর্থ হয়েছে', { id: toastId })
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!aboutTitle.trim()) {
      toast.error('অনুগ্রহ করে শিরোনামটি লিখুন')
      return
    }

    if (!aboutDescription.trim()) {
      toast.error('অনুগ্রহ করে বিবরণ টাইপ করুন')
      return
    }

    if (!youtubeUrl.trim()) {
      toast.error('অনুগ্রহ করে ইউটিউব ভিডিও লিংকটি দিন')
      return
    }

    setSaving(true)
    try {
      await updateHomeSettings({
        aboutTitle: aboutTitle.trim(),
        aboutSubtitle: aboutSubtitle.trim() || undefined,
        aboutDescription: aboutDescription.trim(),
        mission: mission.trim() || undefined,
        vision: vision.trim() || undefined,
        youtubeUrl: youtubeUrl.trim(),
        videoThumbnail: videoThumbnail.trim() || undefined,
      })

      toast.success('হোম পেজ সেটিংস সফলভাবে সেভ করা হয়েছে!')
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'সেটিং সেভ করতে ব্যর্থ হয়েছে')
    } finally {
      setSaving(false)
    }
  }

  const videoId = getYoutubeVideoId(youtubeUrl)
  const previewThumbnail =
    videoThumbnail.trim() ||
    (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '')
  const embedPreviewUrl = getEmbedYoutubeUrl(youtubeUrl)

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center text-sm text-muted-foreground flex items-center gap-2">
          <RefreshCw className="size-4 animate-spin text-primary" />
          হোম সেটিংস লোড হচ্ছে...
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-r from-primary/10 via-background to-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Video className="h-4 w-4" /> হোম পেজ সেটিংস
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              আমাদের সম্পর্কে, ইউটিউব ভিডিও ও কাস্টম থাম্বনেল
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              হোম পেজের "আমাদের সম্পর্কে" সেকশনের লেখা, মিশন, ভিশন, ইউটিউব ভিডিও এবং থাম্বনেল ইমেজ আপলোড করে কাস্টমাইজ করুন।
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: About Us Form Fields (7 Cols) */}
          <div className="space-y-6 lg:col-span-7">
            <SectionCard
              title="আমাদের সম্পর্কে লেখা ও তথ্য"
              description="হোম পেজে প্রদর্শিত শিরোনাম, সাবটাইটেল ও বিস্তারিত বিবরণ প্রদান করুন।"
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="about-title">মূল শিরোনাম (Title)</Label>
                  <Input
                    id="about-title"
                    value={aboutTitle}
                    onChange={(e) => setAboutTitle(e.target.value)}
                    placeholder="যেমন: আমাদের সম্পর্কে — ডিওএইচএস কোচিং সেন্টার"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="about-subtitle">সাবটাইটেল / স্লোগান (Subtitle)</Label>
                  <Input
                    id="about-subtitle"
                    value={aboutSubtitle}
                    onChange={(e) => setAboutSubtitle(e.target.value)}
                    placeholder="যেমন: আমাদের উদ্দেশ্য, লক্ষ্য ও শিক্ষার গুণগত মান"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="about-desc">বিস্তারিত বিবরণ (Description)</Label>
                  <Textarea
                    id="about-desc"
                    value={aboutDescription}
                    onChange={(e) => setAboutDescription(e.target.value)}
                    placeholder="কোচিং সেন্টারের পরিচয়, সুবিধা ও অর্জন নিয়ে বিস্তারিত লিখুন..."
                    rows={6}
                    required
                    className="resize-y"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="mission" className="flex items-center gap-1.5 text-xs">
                      <Target className="size-3.5 text-primary" />
                      আমাদের মিশন (Mission)
                    </Label>
                    <Textarea
                      id="mission"
                      value={mission}
                      onChange={(e) => setMission(e.target.value)}
                      placeholder="মিশনের বিবরণ লিখুন..."
                      rows={3}
                      className="resize-none text-xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vision" className="flex items-center gap-1.5 text-xs">
                      <Compass className="size-3.5 text-primary" />
                      আমাদের ভিশন (Vision)
                    </Label>
                    <Textarea
                      id="vision"
                      value={vision}
                      onChange={(e) => setVision(e.target.value)}
                      placeholder="ভিশনের বিবরণ লিখুন..."
                      rows={3}
                      className="resize-none text-xs"
                    />
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Right Column: YouTube Video Settings & Image Upload (5 Cols) */}
          <div className="space-y-6 lg:col-span-5">
            <SectionCard
              title="ইউটিউব ভিডিও ও কাস্টম থাম্বনেল"
              description="ইউটিউব লিংক দিন এবং ডিভাইস থেকে থাম্বনেল ছবি আপলোড করুন।"
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="yt-url" className="flex items-center justify-between text-xs">
                    <span>YouTube Video URL</span>
                    <span className="text-[11px] text-muted-foreground">watch?v=... / youtu.be/...</span>
                  </Label>
                  <Input
                    id="yt-url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=XXXXXXX"
                    required
                  />
                </div>

                {/* Upload Thumbnail Button & Control */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-1 text-xs">
                    <ImageIcon className="size-3.5 text-primary" />
                    কাস্টম ভিডিও থাম্বনেল আপলোড (Direct File Upload)
                  </Label>

                  {/* Hidden File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailFileUpload}
                    className="hidden"
                  />

                  <div className="flex flex-col gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="w-full gap-2 border-dashed border-2 py-5 hover:bg-muted/50"
                    >
                      {uploadingImage ? (
                        <>
                          <RefreshCw className="size-4 animate-spin text-primary" />
                          ছবি আপলোড হচ্ছে...
                        </>
                      ) : (
                        <>
                          <Upload className="size-4 text-primary" />
                          ডিভাইস থেকে থাম্বনেল ছবি বেছে নিন
                        </>
                      )}
                    </Button>

                    {videoThumbnail && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 p-2 text-xs">
                        <span className="truncate text-muted-foreground font-mono text-[11px] max-w-[200px]">
                          {videoThumbnail}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => setVideoThumbnail('')}
                          className="h-7 text-xs text-destructive hover:bg-destructive/10"
                        >
                          <X className="size-3.5 mr-1" /> রিমুভ
                        </Button>
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    কোনো ছবি আপলোড না করলে ইউটিউবের ডিফল্ট থাম্বনেল ব্যবহৃত হবে।
                  </p>
                </div>

                {/* Live YouTube & Thumbnail Preview Card */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                    <Play className="size-3.5 text-primary" />
                    লাইভ ভিডিও ও থাম্বনেল প্রিভিউ
                  </span>

                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black border border-border shadow-md">
                    {previewThumbnail ? (
                      <div className="relative h-full w-full flex items-center justify-center">
                        <img
                          src={previewThumbnail}
                          alt="Thumbnail Preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30" />
                        <div className="relative z-10 flex size-12 items-center justify-center rounded-full bg-primary text-white shadow-lg">
                          <Play className="size-5 fill-current translate-x-0.5" />
                        </div>
                      </div>
                    ) : embedPreviewUrl ? (
                      <iframe
                        src={embedPreviewUrl}
                        title="YouTube Video Preview"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground bg-muted">
                        সঠিক ইউটিউব লিংক ও থাম্বনেল ছবি দিন
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SectionCard>

            <Button
              type="submit"
              size="lg"
              className="w-full gap-2 shadow-md h-12 text-sm font-semibold rounded-2xl"
              disabled={saving || uploadingImage}
            >
              {saving ? (
                <>সেভ হচ্ছে...</>
              ) : (
                <>
                  <Save className="size-4" />
                  পরিবর্তনসমূহ সেভ করুন (Save Settings)
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
