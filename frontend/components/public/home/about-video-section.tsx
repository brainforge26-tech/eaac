'use client'

import { useEffect, useState } from 'react'
import { Sparkles, Target, Compass, Play } from 'lucide-react'
import { getHomeSettings, type ServerHomeSettings } from '@/serverdata/home-settings'

/**
 * Utility to extract YouTube Video ID from any YouTube URL
 */
export function getYoutubeVideoId(url: string): string {
  if (!url) return ''
  try {
    if (url.includes('youtube.com/watch')) {
      const urlObj = new URL(url)
      return urlObj.searchParams.get('v') || ''
    } else if (url.includes('youtu.be/')) {
      const parts = url.split('youtu.be/')
      return parts[1]?.split('?')[0] || ''
    } else if (url.includes('youtube.com/embed/')) {
      const parts = url.split('youtube.com/embed/')
      return parts[1]?.split('?')[0] || ''
    }
  } catch (err) {
    console.error('Invalid YouTube URL format:', err)
  }
  return ''
}

/**
 * Utility to convert any YouTube URL to embed format
 */
export function getEmbedYoutubeUrl(url: string): string {
  const videoId = getYoutubeVideoId(url)
  return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0` : url
}

export function AboutVideoSection() {
  const [settings, setSettings] = useState<ServerHomeSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getHomeSettings()
        setSettings(data)
      } catch (err) {
        console.error('Failed to load home settings:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const defaultTitle = 'আমাদের সম্পর্কে — ডিওএইচএস কোচিং সেন্টার'
  const defaultSubtitle = 'আমাদের রূপকল্প ও ভবিষ্যৎ লক্ষ্য'
  const defaultDescription =
    'ডিওএইচএস কোচিং সেন্টার বাংলাদেশের অন্যতম অগ্রগামী ও নির্ভরযোগ্য শিক্ষা প্রতিষ্ঠান। বিগত এক দশক ধরে আমরা অত্যন্ত নিষ্ঠা ও সুনামের সাথে ষষ্ঠ থেকে দ্বাদশ শ্রেণী এবং ভর্তি পরীক্ষার্থীদের মানসম্মত শিক্ষা সেবা প্রদান করে আসছি। আমাদের রয়েছে অভিজ্ঞ ও নিবেদিতপ্রাণ শিক্ষক মণ্ডলী, চমৎকার ক্লাসরুম পরিবেশ এবং আধুনিক শিক্ষা উপকরণ।'
  const defaultMission =
    'প্রতিটি শিক্ষার্থীকে সুনির্দিষ্ট দিকনির্দেশনা এবং মানসম্পন্ন শিক্ষার মাধ্যমে সাফল্যের শীর্ষে পৌঁছে দেওয়া।'
  const defaultVision =
    'আধুনিক ও ডিজিটাল প্রযুক্তির সমন্বয়ে প্রতিটি শিক্ষার্থীর মেধা বিকাশ ও উজ্জ্বল ভবিষ্যৎ নিশ্চিত করা।'
  const defaultYoutube = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'

  const title = settings?.aboutTitle || defaultTitle
  const subtitle = settings?.aboutSubtitle || defaultSubtitle
  const description = settings?.aboutDescription || defaultDescription
  const mission = settings?.mission || defaultMission
  const vision = settings?.vision || defaultVision
  const rawYoutubeUrl = settings?.youtubeUrl || defaultYoutube

  const videoId = getYoutubeVideoId(rawYoutubeUrl)
  // Use custom thumbnail if set by Admin, otherwise default to YouTube HQ Thumbnail
  const thumbnailUrl =
    settings?.videoThumbnail?.trim() ||
    (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '')

  const embedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1&rel=0`
    : ''

  const togglePlay = () => {
    setIsPlaying((prev) => !prev)
  }

  return (
    <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-background via-muted/30 to-background">
      {/* Background Accents */}
      <div className="pointer-events-none absolute -left-20 top-1/4 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-1/4 size-80 rounded-full bg-blue-500/15 blur-3xl" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Equal 50/50 Desktop 6-Col & 6-Col Grid with Full Height Stretch */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          
          {/* ── Left Column: About Us Content (6 Cols) ── */}
          <div className="space-y-6 lg:col-span-6 flex flex-col justify-center">
            {/* Header Badge */}
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" />
              <span>আমাদের সম্পর্কে</span>
            </div>

            {/* Title & Subtitle */}
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl leading-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="text-sm sm:text-base font-medium text-primary/90">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Main Description */}
            <div className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
              {description}
            </div>

            {/* Mission & Vision Cards */}
            <div className="grid gap-4 sm:grid-cols-2 pt-2 mt-auto">
              {mission && (
                <div className="rounded-2xl border border-border/60 bg-card p-4 space-y-2 shadow-xs transition-all hover:border-primary/40 hover:shadow-md flex flex-col justify-between">
                  <div className="flex items-center gap-2.5 text-primary">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-primary/10">
                      <Target className="size-4" />
                    </div>
                    <h3 className="font-bold text-sm text-foreground">আমাদের মিশন (Mission)</h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {mission}
                  </p>
                </div>
              )}

              {vision && (
                <div className="rounded-2xl border border-border/60 bg-card p-4 space-y-2 shadow-xs transition-all hover:border-primary/40 hover:shadow-md flex flex-col justify-between">
                  <div className="flex items-center gap-2.5 text-primary">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-primary/10">
                      <Compass className="size-4" />
                    </div>
                    <h3 className="font-bold text-sm text-foreground">আমাদের ভিশন (Vision)</h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {vision}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── Right Column: Customized Full-Height Pure Video Player (6 Cols) without Outer Borders ── */}
          <div className="lg:col-span-6 flex flex-col h-full">
            <div className="relative w-full h-full min-h-[360px] sm:min-h-[440px] lg:min-h-[480px] flex flex-col rounded-3xl overflow-hidden shadow-2xl bg-black">
              
              {/* Pure Video Frame Container - Full Height Stretch */}
              <div className="relative flex-1 w-full h-full overflow-hidden rounded-3xl bg-black shadow-inner">
                {loading ? (
                  <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground bg-muted animate-pulse">
                    ভিডিও লোড হচ্ছে...
                  </div>
                ) : isPlaying && embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title="Custom Video Player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0 rounded-3xl"
                  />
                ) : (
                  /* Custom Poster & Centered Play Button Overlay */
                  <div
                    onClick={togglePlay}
                    className="relative h-full w-full cursor-pointer group flex items-center justify-center overflow-hidden rounded-3xl"
                  >
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt="Video Thumbnail"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
                    )}

                    {/* Dark Vignette Overlay */}
                    <div className="absolute inset-0 bg-black/35 transition-opacity group-hover:bg-black/25" />

                    {/* Custom Centered Glowing Play Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        togglePlay()
                      }}
                      aria-label="Play Video"
                      className="relative z-10 flex size-16 sm:size-20 items-center justify-center rounded-full bg-primary text-white shadow-[0_10px_35px_rgba(37,99,235,0.6)] transition-all duration-300 group-hover:scale-115 group-hover:bg-primary/90 cursor-pointer"
                    >
                      <span className="absolute -inset-2 rounded-full bg-primary/40 animate-ping pointer-events-none" />
                      <Play className="size-7 sm:size-8 fill-current translate-x-0.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
