'use client'

import { RichTextEditor } from '@/components/ui/rich-text-editor'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ServerLesson } from '@/serverdata/sections'
import {
  FileText,
  Video,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  BookOpen,
  X,
} from 'lucide-react'

function YoutubeIcon({ className = "w-4 h-4 text-red-500" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  )
}

interface LessonModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (formData: FormData) => Promise<void>
  sectionId: string
  lessonToEdit?: ServerLesson | null
  defaultLessonType?: 'PDF' | 'VIDEO'
  loading?: boolean
}

function extractYouTubeId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/
  const match = url.match(regExp)
  return match && match[2].length === 11 ? match[2] : null
}

export function LessonModal({
  isOpen,
  onClose,
  onSave,
  sectionId,
  lessonToEdit,
  defaultLessonType = 'PDF',
  loading = false,
}: LessonModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [lessonType, setLessonType] = useState<'PDF' | 'VIDEO'>(defaultLessonType)
  const [videoSource, setVideoSource] = useState<'UPLOAD' | 'YOUTUBE'>('YOUTUBE')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [externalPdfUrl, setExternalPdfUrl] = useState('')
  const [duration, setDuration] = useState<number>(0)
  const [isPreview, setIsPreview] = useState(false)
  const [isDownloadable, setIsDownloadable] = useState(true)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Upload progress simulation state
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (lessonToEdit) {
      setTitle(lessonToEdit.title)
      setDescription(lessonToEdit.description ?? '')
      setLessonType(lessonToEdit.lessonType)
      setVideoSource(lessonToEdit.videoSource ?? 'YOUTUBE')
      setYoutubeUrl(lessonToEdit.youtubeUrl ?? '')
      setExternalPdfUrl(lessonToEdit.lessonType === 'PDF' ? (lessonToEdit.fileUrl ?? '') : '')
      setDuration(lessonToEdit.duration ? Math.round(lessonToEdit.duration / 60) : 0)
      setIsPreview(lessonToEdit.isPreview ?? false)
      setIsDownloadable(lessonToEdit.isDownloadable ?? true)
      setSelectedFile(null)
    } else {
      setTitle('')
      setDescription('')
      setLessonType(defaultLessonType)
      setVideoSource('YOUTUBE')
      setYoutubeUrl('')
      setExternalPdfUrl('')
      setDuration(0)
      setIsPreview(false)
      setIsDownloadable(true)
      setSelectedFile(null)
    }
    setUploadProgress(0)
    setIsUploading(false)
    setErrorMessage(null)
  }, [lessonToEdit, isOpen, defaultLessonType])

  const youtubeId = extractYouTubeId(youtubeUrl)
  const isYouTubeValid = !youtubeUrl || youtubeId !== null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (lessonType === 'PDF') {
        if (file.type !== 'application/pdf') {
          setErrorMessage('Please select a valid PDF file')
          return
        }
        if (file.size > 10 * 1024 * 1024) {
          setErrorMessage('PDF exceeds 10 MB Cloudinary limit. Please compress it or paste an External PDF URL below.')
          return
        }
      }
      if (lessonType === 'VIDEO') {
        if (!file.type.startsWith('video/')) {
          setErrorMessage('Please select a valid video file (.mp4, .webm, .mov)')
          return
        }
        if (file.size > 100 * 1024 * 1024) {
          setErrorMessage('Video file exceeds 100 MB limit. For larger classes, please use a YouTube Unlisted link.')
          return
        }
      }
      setErrorMessage(null)
      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setErrorMessage('Title is required')
      return
    }

    if (lessonType === 'VIDEO' && videoSource === 'YOUTUBE') {
      if (!youtubeUrl.trim() || !youtubeId) {
        setErrorMessage('A valid YouTube video link is required')
        return
      }
    }

    if (!lessonToEdit) {
      if (lessonType === 'PDF' && !selectedFile && !externalPdfUrl.trim()) {
        setErrorMessage('Please upload a PDF file or paste an External PDF URL')
        return
      }
      if (lessonType === 'VIDEO' && videoSource === 'UPLOAD' && !selectedFile) {
        setErrorMessage('Please select a Video file to upload')
        return
      }
    }

    setErrorMessage(null)
    setIsUploading(true)
    setUploadProgress(25)

    const formData = new FormData()
    formData.append('sectionId', sectionId)
    formData.append('title', title.trim())
    if (description.trim()) formData.append('description', description.trim())
    formData.append('lessonType', lessonType)
    if (lessonType === 'VIDEO') formData.append('videoSource', videoSource)
    if (lessonType === 'VIDEO' && videoSource === 'YOUTUBE') {
      formData.append('youtubeUrl', youtubeUrl.trim())
    }
    if (duration > 0) {
      formData.append('duration', String(duration * 60))
    }
    formData.append('isPreview', String(isPreview))
    if (lessonType === 'PDF') {
      formData.append('isDownloadable', String(isDownloadable))
      if (!selectedFile && externalPdfUrl.trim()) {
        formData.append('fileUrl', externalPdfUrl.trim())
      }
    }

    if (selectedFile) {
      formData.append('file', selectedFile)
    }

    const interval = setInterval(() => {
      setUploadProgress((prev) => (prev < 90 ? prev + 15 : prev))
    }, 400)

    try {
      await onSave(formData)
      setUploadProgress(100)
      clearInterval(interval)
      onClose()
    } catch (err: any) {
      clearInterval(interval)
      setIsUploading(false)
      setUploadProgress(0)
      setErrorMessage(err?.message ?? 'Failed to save lesson')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl lg:max-w-5xl w-[95vw] max-h-[92vh] overflow-y-auto p-0 rounded-3xl overflow-hidden border-border/80 shadow-2xl bg-background">
        {/* ── Header Banner ── */}
        <div className="border-b border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-background px-6 py-5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curriculum Lesson Builder</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              {lessonToEdit ? 'Edit Lesson' : 'Add New Lesson'}
            </h2>
          </div>
        </div>

        {errorMessage && (
          <div className="mx-6 mt-4 flex items-center gap-2 p-3.5 text-sm rounded-xl bg-destructive/10 text-destructive border border-destructive/20 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ── Form Body with 2-Column Responsive Layout ── */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* ── Left Column: Title & Rich Text Editor ── */}
            <div className="lg:col-span-7 space-y-5">
              {/* Lesson Title */}
              <div className="space-y-2">
                <Label htmlFor="lesson-title" className="font-semibold text-foreground">
                  Lesson Title *
                </Label>
                <Input
                  id="lesson-title"
                  placeholder="e.g. Module 1: Introduction to React & Component Lifecycle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={loading || isUploading}
                  className="h-11 rounded-xl text-base font-medium"
                  required
                />
              </div>

              {/* Rich Text Editor */}
              <div className="space-y-2">
                <Label className="font-semibold text-foreground">
                  Lesson Content, Notes & Syllabus (Rich Text)
                </Label>
                <RichTextEditor
                  value={description}
                  onChange={setDescription}
                  placeholder="Provide lecture notes, resource links, prerequisites, bullet points, or instructions..."
                  minHeight="260px"
                />
              </div>
            </div>

            {/* ── Right Column: Media Source, File Upload & Settings ── */}
            <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
              <div className="space-y-6">
                {/* Lesson Type Buttons */}
                <div className="space-y-2">
                  <Label className="font-semibold text-foreground">Lesson Format</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setLessonType('PDF')}
                      disabled={loading || isUploading || Boolean(lessonToEdit)}
                      className={`flex items-center justify-center gap-2.5 p-3.5 rounded-xl border transition-all text-sm font-semibold ${
                        lessonType === 'PDF'
                          ? 'border-primary bg-primary/10 text-primary shadow-xs ring-2 ring-primary/20'
                          : 'border-border bg-card hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span>PDF Document</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLessonType('VIDEO')}
                      disabled={loading || isUploading || Boolean(lessonToEdit)}
                      className={`flex items-center justify-center gap-2.5 p-3.5 rounded-xl border transition-all text-sm font-semibold ${
                        lessonType === 'VIDEO'
                          ? 'border-primary bg-primary/10 text-primary shadow-xs ring-2 ring-primary/20'
                          : 'border-border bg-card hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      <Video className="w-5 h-5 text-emerald-500" />
                      <span>Video Lesson</span>
                    </button>
                  </div>
                </div>

                {/* PDF File Picker */}
                {lessonType === 'PDF' && (
                  <div className="space-y-3 p-5 rounded-2xl border border-dashed border-border bg-muted/20">
                    <Label className="text-sm font-semibold flex items-center gap-2 text-foreground">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span>Upload PDF Document</span>
                    </Label>
                    <Input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleFileChange}
                      disabled={loading || isUploading}
                      className="cursor-pointer bg-background"
                    />
                    {selectedFile ? (
                      <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                    ) : lessonToEdit?.fileUrl ? (
                      <div className="text-xs text-muted-foreground">
                        Current PDF:{' '}
                        <a href={lessonToEdit.fileUrl} target="_blank" rel="noreferrer" className="underline text-primary font-medium">
                          View Existing PDF Document
                        </a>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Max direct upload: 10 MB (Cloudinary).</p>
                    )}

                    <div className="pt-2 border-t border-border/50 space-y-1.5">
                      <Label htmlFor="external-pdf-url" className="text-xs font-medium text-muted-foreground">
                        Or paste External PDF URL (for files &gt; 10 MB, e.g. Google Drive / Direct PDF)
                      </Label>
                      <Input
                        id="external-pdf-url"
                        type="url"
                        placeholder="https://drive.google.com/file/d/.../preview"
                        value={externalPdfUrl}
                        onChange={(e) => setExternalPdfUrl(e.target.value)}
                        disabled={loading || isUploading || Boolean(selectedFile)}
                        className="h-9 text-xs bg-background"
                      />
                    </div>
                  </div>
                )}

                {/* Video Options */}
                {lessonType === 'VIDEO' && (
                  <div className="space-y-4 p-5 rounded-2xl border border-border bg-muted/20">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-foreground">Video Provider</Label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                          <input
                            type="radio"
                            name="videoSource"
                            value="UPLOAD"
                            checked={videoSource === 'UPLOAD'}
                            onChange={() => setVideoSource('UPLOAD')}
                            disabled={loading || isUploading || Boolean(lessonToEdit)}
                            className="accent-primary"
                          />
                          <Upload className="w-4 h-4 text-primary" />
                          <span>Direct Video Upload</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                          <input
                            type="radio"
                            name="videoSource"
                            value="YOUTUBE"
                            checked={videoSource === 'YOUTUBE'}
                            onChange={() => setVideoSource('YOUTUBE')}
                            disabled={loading || isUploading || Boolean(lessonToEdit)}
                            className="accent-red-500"
                          />
                          <YoutubeIcon className="w-4 h-4 text-red-500" />
                          <span>YouTube Link</span>
                        </label>
                      </div>
                    </div>

                    {/* Upload Video File */}
                    {videoSource === 'UPLOAD' && (
                      <div className="space-y-3 pt-2">
                        <Label htmlFor="video-file" className="text-xs font-semibold text-muted-foreground">
                          Select Video (.mp4, .webm, .mov)
                        </Label>
                        <Input
                          id="video-file"
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                          onChange={handleFileChange}
                          disabled={loading || isUploading}
                          className="cursor-pointer bg-background"
                        />
                        {selectedFile ? (
                          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Ready: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                          </div>
                        ) : lessonToEdit?.fileUrl ? (
                          <div className="space-y-2">
                            <video src={lessonToEdit.fileUrl} controls className="w-full max-h-40 rounded-xl bg-black" />
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* YouTube URL */}
                    {videoSource === 'YOUTUBE' && (
                      <div className="space-y-3 pt-2">
                        <Label htmlFor="yt-url" className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                          <YoutubeIcon className="w-4 h-4 text-red-500" />
                          <span>YouTube URL *</span>
                        </Label>
                        <Input
                          id="yt-url"
                          placeholder="https://www.youtube.com/watch?v=..."
                          value={youtubeUrl}
                          onChange={(e) => setYoutubeUrl(e.target.value)}
                          disabled={loading || isUploading}
                          className="bg-background"
                        />
                        {youtubeId && (
                          <div className="aspect-video w-full overflow-hidden rounded-xl border bg-black shadow-xs">
                            <iframe
                              src={`https://www.youtube.com/embed/${youtubeId}`}
                              className="w-full h-full"
                              allowFullScreen
                              title="YouTube preview"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Duration & Free Preview Toggle Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lesson-duration" className="font-semibold text-foreground">
                      Duration (Minutes)
                    </Label>
                    <Input
                      id="lesson-duration"
                      type="number"
                      min={0}
                      placeholder="15"
                      value={duration || ''}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      disabled={loading || isUploading}
                      className="h-11 rounded-xl font-medium"
                    />
                  </div>

                  <div className="space-y-2 flex flex-col justify-end">
                    <label className="flex items-center gap-3 p-3 rounded-xl border border-border/80 bg-card cursor-pointer hover:bg-muted/50 transition-all">
                      <input
                        type="checkbox"
                        checked={isPreview}
                        onChange={(e) => setIsPreview(e.target.checked)}
                        disabled={loading || isUploading}
                        className="w-4 h-4 rounded accent-primary cursor-pointer"
                      />
                      <div className="text-xs">
                        <div className="font-bold text-foreground flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                          <span>🔓 Free Preview</span>
                        </div>
                        <div className="text-muted-foreground text-[11px]">Allow guests to preview</div>
                      </div>
                    </label>
                  </div>
                </div>

                {lessonType === 'PDF' && (
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-border/80 bg-card cursor-pointer hover:bg-muted/50 transition-all">
                    <input
                      type="checkbox"
                      checked={isDownloadable}
                      onChange={(e) => setIsDownloadable(e.target.checked)}
                      disabled={loading || isUploading}
                      className="w-4 h-4 rounded accent-primary cursor-pointer"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-foreground flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-sky-600" />
                        <span>Allow PDF Download</span>
                      </div>
                      <div className="text-muted-foreground text-[11px]">
                        Uncheck to restrict enrolled students to online view-only mode
                      </div>
                    </div>
                  </label>
                )}

                {/* Upload Progress Bar */}
                {isUploading && (
                  <div className="space-y-2 p-4 rounded-xl bg-muted border border-border">
                    <div className="flex justify-between text-xs font-semibold text-primary">
                      <span>Uploading & Processing Material...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}
              </div>

              {/* ── Action Buttons Footer ── */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-border/60">
                <Button type="button" variant="outline" onClick={onClose} disabled={loading || isUploading} className="rounded-xl px-5">
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || isUploading || !title.trim()} className="rounded-xl px-6 font-bold shadow-md">
                  {isUploading ? 'Uploading...' : lessonToEdit ? 'Save Changes' : 'Create Lesson'}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
