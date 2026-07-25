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
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ServerLesson } from '@/serverdata/sections'
import { FileText, Video, Upload, CheckCircle2, AlertCircle, Eye } from 'lucide-react'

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
  loading = false,
}: LessonModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [lessonType, setLessonType] = useState<'PDF' | 'VIDEO'>('PDF')
  const [videoSource, setVideoSource] = useState<'UPLOAD' | 'YOUTUBE'>('UPLOAD')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [duration, setDuration] = useState<number>(0)
  const [isPreview, setIsPreview] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Upload progress simulation state for visual progress feedback
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (lessonToEdit) {
      setTitle(lessonToEdit.title)
      setDescription(lessonToEdit.description ?? '')
      setLessonType(lessonToEdit.lessonType)
      setVideoSource(lessonToEdit.videoSource ?? 'UPLOAD')
      setYoutubeUrl(lessonToEdit.youtubeUrl ?? '')
      setDuration(lessonToEdit.duration ? Math.round(lessonToEdit.duration / 60) : 0) // convert seconds to mins for display
      setIsPreview(lessonToEdit.isPreview ?? false)
      setSelectedFile(null)
    } else {
      setTitle('')
      setDescription('')
      setLessonType('PDF')
      setVideoSource('UPLOAD')
      setYoutubeUrl('')
      setDuration(0)
      setIsPreview(false)
      setSelectedFile(null)
    }
    setUploadProgress(0)
    setIsUploading(false)
    setErrorMessage(null)
  }, [lessonToEdit, isOpen])

  const youtubeId = extractYouTubeId(youtubeUrl)
  const isYouTubeValid = !youtubeUrl || youtubeId !== null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (lessonType === 'PDF' && file.type !== 'application/pdf') {
        setErrorMessage('Please select a valid PDF file')
        return
      }
      if (lessonType === 'VIDEO' && !file.type.startsWith('video/')) {
        setErrorMessage('Please select a valid video file (.mp4, .webm, .mov)')
        return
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
      if (lessonType === 'PDF' && !selectedFile) {
        setErrorMessage('Please select a PDF file to upload')
        return
      }
      if (lessonType === 'VIDEO' && videoSource === 'UPLOAD' && !selectedFile) {
        setErrorMessage('Please select a Video file to upload to Cloudinary')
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
      formData.append('duration', String(duration * 60)) // store seconds in DB
    }
    formData.append('isPreview', String(isPreview))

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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {lessonToEdit ? 'Edit Lesson' : 'Add New Lesson'}
          </DialogTitle>
        </DialogHeader>

        {errorMessage && (
          <div className="flex items-center gap-2 p-3 text-sm rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 py-2">
          {/* Lesson Title */}
          <div className="space-y-2">
            <Label htmlFor="lesson-title">Lesson Title *</Label>
            <Input
              id="lesson-title"
              placeholder="e.g. Introduction to React Hooks"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading || isUploading}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label>Description & Notes (Rich Text)</Label>
            <RichTextEditor
              value={description}
              onChange={setDescription}
              placeholder="Brief summary, lecture notes, links, or instructions..."
              minHeight="120px"
            />
          </div>

          {/* Lesson Type Selector */}
          <div className="space-y-2">
            <Label>Lesson Type</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLessonType('PDF')}
                disabled={loading || isUploading || Boolean(lessonToEdit)}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all text-sm font-medium ${
                  lessonType === 'PDF'
                    ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm'
                    : 'border-border bg-card hover:bg-muted text-muted-foreground'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>PDF Document</span>
              </button>
              <button
                type="button"
                onClick={() => setLessonType('VIDEO')}
                disabled={loading || isUploading || Boolean(lessonToEdit)}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all text-sm font-medium ${
                  lessonType === 'VIDEO'
                    ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm'
                    : 'border-border bg-card hover:bg-muted text-muted-foreground'
                }`}
              >
                <Video className="w-4 h-4" />
                <span>Video Lesson</span>
              </button>
            </div>
          </div>

          {/* PDF Upload Section */}
          {lessonType === 'PDF' && (
            <div className="space-y-3 p-4 rounded-xl border border-dashed border-border bg-muted/30">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <span>PDF File Upload</span>
              </Label>
              <Input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                disabled={loading || isUploading}
                className="cursor-pointer"
              />
              {selectedFile ? (
                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              ) : lessonToEdit?.fileUrl ? (
                <div className="text-xs text-muted-foreground">
                  Current PDF:{' '}
                  <a href={lessonToEdit.fileUrl} target="_blank" rel="noreferrer" className="underline text-primary">
                    View Existing PDF
                  </a>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Upload a PDF document (max 100MB).</p>
              )}
            </div>
          )}

          {/* Video Lesson Options */}
          {lessonType === 'VIDEO' && (
            <div className="space-y-4 p-4 rounded-xl border border-border bg-muted/20">
              <div className="space-y-2">
                <Label>Video Storage Source</Label>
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
                    <span>Upload Video (Cloudinary)</span>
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
                    <span>YouTube Video Link</span>
                  </label>
                </div>
              </div>

              {/* Uploaded Video File Picker */}
              {videoSource === 'UPLOAD' && (
                <div className="space-y-3 pt-2">
                  <Label htmlFor="video-file" className="text-sm font-semibold">
                    Select Video File (.mp4, .webm, .mov)
                  </Label>
                  <Input
                    id="video-file"
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                    onChange={handleFileChange}
                    disabled={loading || isUploading}
                    className="cursor-pointer"
                  />
                  {selectedFile ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ready to upload: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  ) : lessonToEdit?.fileUrl ? (
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground flex items-center justify-between">
                        <span>Current Uploaded Video</span>
                        <Badge variant="outline">Cloudinary Hosted</Badge>
                      </div>
                      <video src={lessonToEdit.fileUrl} controls className="w-full max-h-48 rounded-lg bg-black" />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Video will be stored securely on Cloudinary CDN.</p>
                  )}
                </div>
              )}

              {/* YouTube Link Input */}
              {videoSource === 'YOUTUBE' && (
                <div className="space-y-3 pt-2">
                  <Label htmlFor="yt-url" className="text-sm font-semibold flex items-center gap-2">
                    <YoutubeIcon className="w-4 h-4 text-red-500" />
                    <span>YouTube Video URL *</span>
                  </Label>
                  <Input
                    id="yt-url"
                    placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ or https://youtu.be/..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    disabled={loading || isUploading}
                  />
                  {!isYouTubeValid && (
                    <p className="text-xs text-destructive">Invalid YouTube URL format. Example: https://www.youtube.com/watch?v=xyz</p>
                  )}
                  {youtubeId && (
                    <div className="space-y-2 mt-2">
                      <div className="text-xs text-muted-foreground">YouTube Video Preview:</div>
                      <div className="aspect-video w-full overflow-hidden rounded-xl border bg-black">
                        <iframe
                          src={`https://www.youtube.com/embed/${youtubeId}`}
                          className="w-full h-full"
                          allowFullScreen
                          title="YouTube preview"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Duration & IsPreview Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lesson-duration">Duration (Minutes)</Label>
              <Input
                id="lesson-duration"
                type="number"
                min={0}
                placeholder="e.g. 15"
                value={duration || ''}
                onChange={(e) => setDuration(Number(e.target.value))}
                disabled={loading || isUploading}
              />
            </div>

            <div className="space-y-2 flex flex-col justify-end">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card cursor-pointer hover:bg-muted/50 transition-all">
                <input
                  type="checkbox"
                  checked={isPreview}
                  onChange={(e) => setIsPreview(e.target.checked)}
                  disabled={loading || isUploading}
                  className="w-4 h-4 rounded accent-primary"
                />
                <div className="text-sm">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-amber-500" />
                    <span>Free Preview Lesson</span>
                  </div>
                  <div className="text-xs text-muted-foreground">Allow non-enrolled students to view this lesson</div>
                </div>
              </label>
            </div>
          </div>

          {/* Upload Progress Bar */}
          {isUploading && (
            <div className="space-y-2 p-3 rounded-xl bg-muted border border-border">
              <div className="flex justify-between text-xs font-semibold text-primary">
                <span>Uploading & Processing Material...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading || isUploading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || isUploading || !title.trim()}>
              {isUploading ? 'Uploading...' : lessonToEdit ? 'Save Changes' : 'Create Lesson'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
