'use client'

import { useEffect, useState, useRef } from 'react'
import {
  Save,
  RotateCcw,
  Sparkles,
  Upload,
  Trash2,
  Globe,
  Image as ImageIcon,
  CheckCircle2,
  ExternalLink,
  Layers,
  Monitor,
  Eye,
  BookOpen,
} from 'lucide-react'
import { toast } from 'sonner'
import { useBranding } from '@/hooks/use-branding'
import {
  getBrandingSettings,
  updateBrandingSettings,
  resetBrandingSettings,
  DEFAULT_BRANDING,
} from '@/serverdata/branding-settings'
import { uploadImageToCloudinary } from '@/serverdata/avatar-upload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export default function BrandingSettingsPage() {
  const { branding: currentBranding, refreshBranding, updateBrandingState } = useBranding()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingFavicon, setUploadingFavicon] = useState(false)
  const [uploadingLoadingLogo, setUploadingLoadingLogo] = useState(false)

  // Form Fields
  const [siteName, setSiteName] = useState('')
  const [siteTitle, setSiteTitle] = useState('')
  const [tagline, setTagline] = useState('')
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null)
  const [loadingLogoUrl, setLoadingLogoUrl] = useState<string | null>(null)
  const [loadingText, setLoadingText] = useState('')
  const [loadingSubtitle, setLoadingSubtitle] = useState('')

  const logoInputRef = useRef<HTMLInputElement>(null)
  const faviconInputRef = useRef<HTMLInputElement>(null)
  const loadingLogoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const data = await getBrandingSettings()
        setSiteName(data.siteName || DEFAULT_BRANDING.siteName)
        setSiteTitle(data.siteTitle || DEFAULT_BRANDING.siteTitle)
        setTagline(data.tagline || DEFAULT_BRANDING.tagline || '')
        setLogoUrl(data.logoUrl || null)
        setFaviconUrl(data.faviconUrl || null)
        setLoadingLogoUrl(data.loadingLogoUrl || null)
        setLoadingText(data.loadingText || DEFAULT_BRANDING.loadingText || '')
        setLoadingSubtitle(data.loadingSubtitle || DEFAULT_BRANDING.loadingSubtitle || '')
      } catch (err) {
        toast.error('ব্র্যান্ডিং সেটিংস লোড করতে ব্যর্থ হয়েছে')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // File upload handlers
  const handleUpload = async (
    file: File,
    type: 'logo' | 'favicon' | 'loadingLogo'
  ) => {
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      toast.error('ফাইলের সাইজ ১০ মেগাবাইটের কম হতে হবে')
      return
    }

    const toastId = toast.loading('ছবি আপলোড হচ্ছে...')
    try {
      if (type === 'logo') setUploadingLogo(true)
      if (type === 'favicon') setUploadingFavicon(true)
      if (type === 'loadingLogo') setUploadingLoadingLogo(true)

      const url = await uploadImageToCloudinary(file, 'branding')

      if (type === 'logo') {
        setLogoUrl(url)
        updateBrandingState({ logoUrl: url })
      } else if (type === 'favicon') {
        setFaviconUrl(url)
        updateBrandingState({ faviconUrl: url })
      } else if (type === 'loadingLogo') {
        setLoadingLogoUrl(url)
        updateBrandingState({ loadingLogoUrl: url })
      }

      toast.success('ছবি সফলভাবে আপলোড হয়েছে!', { id: toastId })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'আপলোড ব্যর্থ হয়েছে', { id: toastId })
    } finally {
      if (type === 'logo') setUploadingLogo(false)
      if (type === 'favicon') setUploadingFavicon(false)
      if (type === 'loadingLogo') setUploadingLoadingLogo(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!siteName.trim()) {
      toast.error('ওয়েবসাইটের নাম অবশ্যই দিতে হবে')
      return
    }

    setSaving(true)
    const toastId = toast.loading('ব্র্যান্ডিং সেটিংস সংরক্ষণ করা হচ্ছে...')

    try {
      const payload = {
        siteName: siteName.trim(),
        siteTitle: siteTitle.trim() || `${siteName.trim()} — Management System`,
        tagline: tagline.trim() || null,
        logoUrl: logoUrl || null,
        faviconUrl: faviconUrl || null,
        loadingLogoUrl: loadingLogoUrl || null,
        loadingText: loadingText.trim() || siteName.trim(),
        loadingSubtitle: loadingSubtitle.trim() || tagline.trim() || null,
      }

      const updated = await updateBrandingSettings(payload)
      updateBrandingState(updated)
      await refreshBranding()

      toast.success('ব্র্যান্ডিং সেটিংস সফলভাবে আপডেট হয়েছে!', { id: toastId })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'সেটিংস সংরক্ষণ ব্যর্থ হয়েছে', { id: toastId })
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    if (!window.confirm('আপনি কি নিশ্চিত যে সকল ব্র্যান্ডিং তথ্য ডিফল্ট মানে রিসেট করতে চান?')) {
      return
    }

    setResetting(true)
    const toastId = toast.loading('ডিফল্ট সেটিংসে রিসেট হচ্ছে...')

    try {
      const resetData = await resetBrandingSettings()
      setSiteName(resetData.siteName)
      setSiteTitle(resetData.siteTitle)
      setTagline(resetData.tagline || '')
      setLogoUrl(null)
      setFaviconUrl(null)
      setLoadingLogoUrl(null)
      setLoadingText(resetData.loadingText || '')
      setLoadingSubtitle(resetData.loadingSubtitle || '')

      updateBrandingState(resetData)
      await refreshBranding()

      toast.success('সফলভাবে ডিফল্ট সেটিংসে রিসেট সম্পন্ন হয়েছে!', { id: toastId })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'রিসেট ব্যর্থ হয়েছে', { id: toastId })
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-4 border-[#146373] border-t-transparent" />
          <p className="text-sm text-muted-foreground">ব্র্যান্ডিং সেটিংস লোড হচ্ছে...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#010F3F] sm:text-3xl">
            ওয়েবসাইট ব্র্যান্ডিং সেটিংস
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            ওয়েবসাইটের নাম, লোগো, ফেভিকন এবং লোডিং স্ক্রিন ডায়নামিকভাবে পরিবর্তন করুন।
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2 md:pt-0">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            disabled={saving || resetting}
            className="rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <RotateCcw className="mr-2 size-4" />
            ডিফল্ট রিসেট
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving || resetting}
            className="rounded-xl bg-[#146373] text-white hover:bg-[#0e4854] shadow-md"
          >
            <Save className="mr-2 size-4" />
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Form Controls (2 cols on large screen) */}
        <div className="space-y-6 lg:col-span-2">
          {/* 1. General Branding */}
          <Card className="border-[#E5E7EB] bg-white shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2 text-[#146373]">
                <Globe className="size-5" />
                <CardTitle className="text-lg">সাধারণ তথ্য (General Branding)</CardTitle>
              </div>
              <CardDescription>
                ওয়েবসাইটের প্রাথমিক নাম, স্লোগান এবং ব্রাউজার পেজ টাইটেল নির্ধারণ করুন।
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="siteName" className="font-medium">
                    ওয়েবসাইটের নাম (Website Name) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="siteName"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    placeholder="e.g. Sikhon Academy"
                    required
                    className="rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">
                    নেভবার, ফুটার, ড্যাশবোর্ড হেডার ও রেজিস্ট্রেশন পেজে প্রদর্শিত হবে।
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tagline" className="font-medium">
                    ওয়েবসাইট ট্যাগলাইন (Website Tagline)
                  </Label>
                  <Input
                    id="tagline"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. আধুনিক শিক্ষা ও মেধা বিকাশের নির্ভরযোগ্য প্রতিষ্ঠান"
                    className="rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">
                    ফুটার এবং ড্যাশবোর্ড লোগোর নিচে প্রদর্শিত হবে।
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="siteTitle" className="font-medium">
                  ব্রাউজার পেজ টাইটেল (Browser Tab Title) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="siteTitle"
                  value={siteTitle}
                  onChange={(e) => setSiteTitle(e.target.value)}
                  placeholder="e.g. Sikhon Academy — Coaching & Management System"
                  required
                  className="rounded-xl"
                />
                <p className="text-xs text-muted-foreground">
                  ব্রাউজার ট্যাবে যে টাইটেল প্রদর্শিত হবে।
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 2. Logo & Favicon Upload */}
          <Card className="border-[#E5E7EB] bg-white shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2 text-[#146373]">
                <ImageIcon className="size-5" />
                <CardTitle className="text-lg">লোগো ও ফেভিকন (Logo & Favicon)</CardTitle>
              </div>
              <CardDescription>
                ওয়েবসাইটের মূল লোগো এবং ব্রাউজার ফেভিকন আপলোড ও পরিবর্তন করুন।
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo Upload Box */}
              <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border/80 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-muted/60 border border-border/50 overflow-hidden">
                    {logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={logoUrl} alt="Website Logo" className="h-full w-full object-contain p-1" />
                    ) : (
                      <ImageIcon className="size-7 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">মূল ওয়েবসাইট লোগো (Website Logo)</p>
                    <p className="text-xs text-muted-foreground">
                      PNG, WebP বা SVG ফরম্যাট সুপারিশকৃত (স্বচ্ছ ব্যাকগ্রাউন্ড)।
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleUpload(file, 'logo')
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingLogo}
                    onClick={() => logoInputRef.current?.click()}
                    className="rounded-xl"
                  >
                    <Upload className="mr-1.5 size-3.5" />
                    {uploadingLogo ? 'আপলোড হচ্ছে...' : logoUrl ? 'লোগো পরিবর্তন' : 'লোগো আপলোড'}
                  </Button>
                  {logoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setLogoUrl(null)
                        updateBrandingState({ logoUrl: null })
                      }}
                      className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Favicon Upload Box */}
              <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border/80 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-muted/60 border border-border/50 overflow-hidden">
                    {faviconUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={faviconUrl} alt="Favicon" className="size-8 object-contain" />
                    ) : (
                      <Globe className="size-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">ব্রাউজার ফেভিকন (Browser Favicon)</p>
                    <p className="text-xs text-muted-foreground">
                      32x32 অথবা 64x64 পিক্সেল সাইজের আইকন (.ico, .png, .svg)।
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={faviconInputRef}
                    type="file"
                    accept="image/png,image/x-icon,image/svg+xml,image/jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleUpload(file, 'favicon')
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingFavicon}
                    onClick={() => faviconInputRef.current?.click()}
                    className="rounded-xl"
                  >
                    <Upload className="mr-1.5 size-3.5" />
                    {uploadingFavicon ? 'আপলোড হচ্ছে...' : faviconUrl ? 'ফেভিকন পরিবর্তন' : 'ফেভিকন আপলোড'}
                  </Button>
                  {faviconUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFaviconUrl(null)
                        updateBrandingState({ faviconUrl: null })
                      }}
                      className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Loading Screen Customization */}
          <Card className="border-[#E5E7EB] bg-white shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2 text-[#146373]">
                <Layers className="size-5" />
                <CardTitle className="text-lg">লোডিং স্ক্রিন সেটিংস (Loading Screen)</CardTitle>
              </div>
              <CardDescription>
                ওয়েবসাইট ও মোবাইল স্প্ল্যাশ স্ক্রিনে প্রদর্শিত লোগো ও টেক্সট কাস্টমাইজ করুন।
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Loading Logo Upload Box */}
              <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border/80 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#146373] to-[#010F3F] text-white overflow-hidden p-1 shadow-sm">
                    {loadingLogoUrl || logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={loadingLogoUrl || logoUrl || ''}
                        alt="Loading Logo"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <BookOpen className="size-6" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">লোডিং স্ক্রিন লোগো</p>
                    <p className="text-xs text-muted-foreground">
                      খালি রাখলে স্বয়ংক্রিয়ভাবে প্রধান ওয়েবসাইট লোগো ব্যবহৃত হবে।
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={loadingLogoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleUpload(file, 'loadingLogo')
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingLoadingLogo}
                    onClick={() => loadingLogoInputRef.current?.click()}
                    className="rounded-xl"
                  >
                    <Upload className="mr-1.5 size-3.5" />
                    {uploadingLoadingLogo ? 'আপলোড হচ্ছে...' : loadingLogoUrl ? 'লোগো পরিবর্তন' : 'লোগো আপলোড'}
                  </Button>
                  {loadingLogoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setLoadingLogoUrl(null)
                        updateBrandingState({ loadingLogoUrl: null })
                      }}
                      className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="loadingText" className="font-medium">
                    লোডিং প্রধান টেক্সট (Loading Text)
                  </Label>
                  <Input
                    id="loadingText"
                    value={loadingText}
                    onChange={(e) => setLoadingText(e.target.value)}
                    placeholder="e.g. Sikhon Academy"
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loadingSubtitle" className="font-medium">
                    লোডিং সাবটাইটেল (Loading Subtitle)
                  </Label>
                  <Input
                    id="loadingSubtitle"
                    value={loadingSubtitle}
                    onChange={(e) => setLoadingSubtitle(e.target.value)}
                    placeholder="e.g. Excellence in Education"
                    className="rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Previews */}
        <div className="space-y-6">
          <Card className="border-[#E5E7EB] bg-white shadow-sm sticky top-6">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2 text-[#146373]">
                <Eye className="size-5" />
                <CardTitle className="text-lg">লাইভ প্রিভিউ (Live Preview)</CardTitle>
              </div>
              <CardDescription>
                আপনার পরিবর্তনের তাৎক্ষণিক প্রিভিউ দেখুন।
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 1. Browser Tab Mockup */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  ব্রাউজার ট্যাব প্রিভিউ
                </Label>
                <div className="rounded-xl border border-border/80 bg-muted/40 p-2 shadow-inner">
                  <div className="flex items-center gap-2 rounded-lg bg-background px-3 py-1.5 shadow-sm border border-border/60 max-w-full">
                    {faviconUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={faviconUrl} alt="Favicon" className="size-4 shrink-0 object-contain" />
                    ) : (
                      <Globe className="size-4 shrink-0 text-primary" />
                    )}
                    <span className="truncate text-xs font-medium text-foreground">
                      {siteTitle || `${siteName || 'Sikhon Academy'} — Management System`}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* 2. Navbar Logo Mockup */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  ওয়েবসাইট নেভবার লোগো
                </Label>
                <div className="flex items-center justify-between rounded-xl border border-border/60 bg-white p-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    {logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={logoUrl} alt={siteName} className="h-9 w-auto max-w-[130px] object-contain rounded" />
                    ) : (
                      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#146373] to-[#0a4656] text-white shadow-sm">
                        <BookOpen className="size-5" />
                      </span>
                    )}
                    <div className="flex flex-col leading-none">
                      <span className="font-display text-base font-bold text-[#146373]">
                        {siteName || 'Sikhon Academy'}
                      </span>
                      {tagline && (
                        <span className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1 max-w-[160px]">
                          {tagline}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* 3. Dashboard Sidebar Mockup */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  ড্যাশবোর্ড সাইডবার ব্র্যান্ডিং
                </Label>
                <div className="rounded-xl bg-[linear-gradient(180deg,#2f3fa8_0%,#1f2c85_100%)] p-4 text-white shadow-sm">
                  <div className="flex items-center gap-3">
                    {logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={logoUrl}
                        alt={siteName}
                        className="h-8 w-auto max-w-[110px] object-contain rounded bg-white/10 p-1"
                      />
                    ) : (
                      <div className="flex size-8 items-center justify-center rounded-xl bg-white/15">
                        <BookOpen className="size-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold leading-tight truncate">
                        {siteName || 'Sikhon Academy'}
                      </p>
                      <p className="text-[10px] text-white/60 truncate">
                        {tagline || 'কোচিং ও একাডেমি'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* 4. Loading Splash Screen Mockup */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  স্প্ল্যাশ / লোডিং স্ক্রিন প্রিভিউ
                </Label>
                <div className="relative flex flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#0F5D73] to-[#083847] p-6 text-white text-center shadow-sm overflow-hidden">
                  <div className="relative mb-3 flex size-14 items-center justify-center rounded-2xl bg-white/10 border border-white/20 p-2 backdrop-blur-sm">
                    {loadingLogoUrl || logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={loadingLogoUrl || logoUrl || ''}
                        alt="Loading Logo"
                        className="max-h-10 w-auto object-contain"
                      />
                    ) : (
                      <BookOpen className="size-7 text-cyan-300" />
                    )}
                  </div>
                  <p className="font-display text-base font-bold text-white">
                    {loadingText || siteName || 'Sikhon Academy'}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-cyan-100/80 mt-0.5">
                    {loadingSubtitle || tagline || 'Excellence in Education'}
                  </p>
                  <div className="mt-3 h-1 w-20 rounded-full bg-white/20 overflow-hidden">
                    <div className="h-full w-full bg-gradient-to-r from-cyan-300 to-emerald-400 rounded-full animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Save Button for Quick Access */}
              <Button
                type="submit"
                disabled={saving || resetting}
                className="w-full rounded-xl bg-[#146373] text-white hover:bg-[#0e4854] shadow-md mt-4"
              >
                <Save className="mr-2 size-4" />
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}
