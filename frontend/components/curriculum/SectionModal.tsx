'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FolderPlus, Layers } from 'lucide-react'

interface SectionModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (title: string) => Promise<void>
  initialTitle?: string
  loading?: boolean
}

export function SectionModal({
  isOpen,
  onClose,
  onSave,
  initialTitle = '',
  loading = false,
}: SectionModalProps) {
  const [title, setTitle] = useState(initialTitle)

  useEffect(() => {
    setTitle(initialTitle)
  }, [initialTitle, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    await onSave(title.trim())
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl p-0 rounded-3xl overflow-hidden border-border/80 shadow-2xl bg-background">
        {/* Header Banner */}
        <div className="border-b border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-background px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Layers className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground">
                {initialTitle ? 'Rename Section' : 'Create New Curriculum Section'}
              </DialogTitle>
              <p className="text-xs text-muted-foreground">
                Organize your course syllabus into clear, structured modules.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="section-title" className="font-semibold text-foreground">
              Section Title *
            </Label>
            <Input
              id="section-title"
              placeholder="e.g. Module 1: Core Fundamentals & Setup"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              className="h-11 rounded-xl text-base font-medium"
              autoFocus
              required
            />
          </div>

          <DialogFooter className="gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="rounded-xl px-5">
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()} className="rounded-xl px-6 font-bold shadow-md">
              {loading ? 'Saving...' : initialTitle ? 'Update Section' : 'Create Section'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
