'use client'

import { useState, useRef } from 'react'
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { uploadImageToCloudinary } from '@/serverdata/avatar-upload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface CourseThumbnailUploadProps {
  value?: string | null
  onChange: (url: string) => void
  disabled?: boolean
}

export function CourseThumbnailUpload({
  value,
  onChange,
  disabled = false,
}: CourseThumbnailUploadProps) {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WebP)')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Thumbnail image must be smaller than 5 MB')
      return
    }

    setUploading(true)
    try {
      const url = await uploadImageToCloudinary(file, 'courses')
      onChange(url)
      toast.success('Thumbnail uploaded successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload thumbnail')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-3">
      <Label className="font-semibold text-foreground">
        Custom Course Thumbnail (16:9 recommended)
      </Label>

      <div className="grid gap-4 sm:grid-cols-12 items-start">
        {/* Preview box */}
        <div className="sm:col-span-5">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-dashed border-border bg-muted/40 flex items-center justify-center">
            {value ? (
              <>
                <img
                  src={value}
                  alt="Course thumbnail preview"
                  className="h-full w-full object-cover"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="absolute right-2 top-2 size-7 rounded-full shadow-md"
                  onClick={() => onChange('')}
                  disabled={disabled || uploading}
                  title="Remove thumbnail"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground p-4 text-center">
                <ImagePlus className="size-7 opacity-60" />
                <span className="text-xs">No thumbnail selected</span>
              </div>
            )}
          </div>
        </div>

        {/* Upload & URL controls */}
        <div className="sm:col-span-7 space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || uploading}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || uploading}
            className="w-full sm:w-auto gap-2 rounded-xl"
          >
            {uploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Uploading to Cloudinary…</span>
              </>
            ) : (
              <>
                <Upload className="size-4" />
                <span>{value ? 'Change Thumbnail' : 'Upload Thumbnail Image'}</span>
              </>
            )}
          </Button>

          <div className="space-y-1">
            <Label htmlFor="course-thumbnail-url" className="text-xs text-muted-foreground">
              Or paste an image URL directly
            </Label>
            <Input
              id="course-thumbnail-url"
              type="url"
              placeholder="https://..."
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
              disabled={disabled || uploading}
              className="h-9 text-xs"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
