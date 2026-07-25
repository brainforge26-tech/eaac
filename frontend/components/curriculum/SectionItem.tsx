'use client'

import { useState } from 'react'
import { ServerSection, ServerLesson } from '@/serverdata/sections'
import { LessonItem } from './LessonItem'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  FolderOpen,
} from 'lucide-react'

interface SectionItemProps {
  section: ServerSection
  sectionIndex: number
  totalSections: number
  onRenameSection: (section: ServerSection) => void
  onDeleteSection: (section: ServerSection) => void
  onMoveSectionUp: (index: number) => void
  onMoveSectionDown: (index: number) => void
  onAddLesson: (sectionId: string) => void
  onEditLesson: (lesson: ServerLesson) => void
  onDeleteLesson: (lesson: ServerLesson) => void
  onReorderLessons: (sectionId: string, updatedLessons: ServerLesson[]) => void
  disabled?: boolean
}

export function SectionItem({
  section,
  sectionIndex,
  totalSections,
  onRenameSection,
  onDeleteSection,
  onMoveSectionUp,
  onMoveSectionDown,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
  onReorderLessons,
  disabled = false,
}: SectionItemProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  const handleMoveLessonUp = (lessonIndex: number) => {
    if (lessonIndex <= 0) return
    const updated = [...section.lessons]
    const temp = updated[lessonIndex]
    updated[lessonIndex] = updated[lessonIndex - 1]
    updated[lessonIndex - 1] = temp

    // re-assign orders
    const reordered = updated.map((item, idx) => ({ ...item, order: idx }))
    onReorderLessons(section.id, reordered)
  }

  const handleMoveLessonDown = (lessonIndex: number) => {
    if (lessonIndex >= section.lessons.length - 1) return
    const updated = [...section.lessons]
    const temp = updated[lessonIndex]
    updated[lessonIndex] = updated[lessonIndex + 1]
    updated[lessonIndex + 1] = temp

    const reordered = updated.map((item, idx) => ({ ...item, order: idx }))
    onReorderLessons(section.id, reordered)
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden transition-all">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-muted/40 border-b border-border/60">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>

          <FolderOpen className="w-5 h-5 text-primary shrink-0" />

          <div className="min-w-0 flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-base text-foreground truncate">{section.title}</h3>
            <Badge variant="secondary" className="text-xs px-2 py-0.5 font-medium">
              {section.lessons.length} {section.lessons.length === 1 ? 'Lesson' : 'Lessons'}
            </Badge>
          </div>
        </div>

        {/* Section Actions */}
        <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onMoveSectionUp(sectionIndex)}
            disabled={disabled || sectionIndex === 0}
            title="Move Section Up"
          >
            <ArrowUp className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onMoveSectionDown(sectionIndex)}
            disabled={disabled || sectionIndex === totalSections - 1}
            title="Move Section Down"
          >
            <ArrowDown className="w-4 h-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1 text-xs"
            onClick={() => onRenameSection(section)}
            disabled={disabled}
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rename</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1 text-xs text-destructive hover:bg-destructive/10"
            onClick={() => onDeleteSection(section)}
            disabled={disabled}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </Button>

          <Button
            type="button"
            size="sm"
            className="h-8 gap-1 text-xs font-semibold"
            onClick={() => onAddLesson(section.id)}
            disabled={disabled}
          >
            <Plus className="w-4 h-4" />
            <span>Add Lesson</span>
          </Button>
        </div>
      </div>

      {/* Section Content: Lessons List */}
      {isExpanded && (
        <div className="p-4 space-y-3">
          {section.lessons.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-border bg-muted/20">
              <p className="text-sm text-muted-foreground mb-3">No lessons created in this section yet.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => onAddLesson(section.id)}
                disabled={disabled}
              >
                <Plus className="w-4 h-4" />
                <span>Add First Lesson</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {section.lessons.map((lesson, idx) => (
                <LessonItem
                  key={lesson.id}
                  lesson={lesson}
                  index={idx}
                  totalLessons={section.lessons.length}
                  onEdit={onEditLesson}
                  onDelete={onDeleteLesson}
                  onMoveUp={handleMoveLessonUp}
                  onMoveDown={handleMoveLessonDown}
                  disabled={disabled}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
