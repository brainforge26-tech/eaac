'use client'

import { ServerLesson } from '@/serverdata/sections'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  FileText,
  Video,
  Eye,
  Clock,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  ExternalLink,
} from 'lucide-react'

function YoutubeIcon({ className = "w-4 h-4 text-red-500" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  )
}

interface LessonItemProps {
  lesson: ServerLesson
  index: number
  totalLessons: number
  onEdit: (lesson: ServerLesson) => void
  onDelete: (lesson: ServerLesson) => void
  onMoveUp: (index: number) => void
  onMoveDown: (index: number) => void
  disabled?: boolean
}

function formatDuration(seconds?: number | null): string {
  if (!seconds) return ''
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs > 0 ? `${secs}s` : ''}`
}

export function LessonItem({
  lesson,
  index,
  totalLessons,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  disabled = false,
}: LessonItemProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-border/80 bg-card hover:border-primary/40 transition-all shadow-xs group">
      {/* Left side: Icon & info */}
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        {/* Lesson type icon */}
        <div className="p-2.5 rounded-lg bg-muted text-foreground shrink-0 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
          {lesson.lessonType === 'PDF' && <FileText className="w-4 h-4 text-blue-500" />}
          {lesson.lessonType === 'VIDEO' && lesson.videoSource === 'YOUTUBE' && (
            <YoutubeIcon className="w-4 h-4 text-red-500" />
          )}
          {lesson.lessonType === 'VIDEO' && lesson.videoSource === 'UPLOAD' && (
            <Video className="w-4 h-4 text-emerald-500" />
          )}
        </div>

        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-foreground truncate">{lesson.title}</span>
            {lesson.isPreview && (
              <Badge variant="secondary" className="text-[10px] py-0 px-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                <Eye className="w-3 h-3 mr-1 inline" /> Free Preview
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] py-0 px-1.5">
              {lesson.lessonType === 'PDF' && 'PDF Document'}
              {lesson.lessonType === 'VIDEO' && lesson.videoSource === 'UPLOAD' && 'Cloudinary Video'}
              {lesson.lessonType === 'VIDEO' && lesson.videoSource === 'YOUTUBE' && 'YouTube Video'}
            </Badge>
          </div>

          {lesson.description && (
            <p className="text-xs text-muted-foreground line-clamp-1">{lesson.description}</p>
          )}

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {lesson.duration ? (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatDuration(lesson.duration)}
              </span>
            ) : null}

            {lesson.fileUrl && (
              <a
                href={lesson.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline flex items-center gap-1 text-[11px]"
              >
                <span>Preview Resource</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {lesson.youtubeUrl && (
              <a
                href={lesson.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-red-500 hover:underline flex items-center gap-1 text-[11px]"
              >
                <span>YouTube Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Reorder & Actions */}
      <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
        {/* Move up / down buttons */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onMoveUp(index)}
          disabled={disabled || index === 0}
          title="Move Up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onMoveDown(index)}
          disabled={disabled || index === totalLessons - 1}
          title="Move Down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </Button>

        {/* Edit & Delete */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={() => onEdit(lesson)}
          disabled={disabled}
          title="Edit Lesson"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(lesson)}
          disabled={disabled}
          title="Delete Lesson"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  )
}
