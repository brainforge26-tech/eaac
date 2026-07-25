'use client'

import React, { useRef, useEffect, useState } from 'react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Link as LinkIcon,
  Unlink,
  Palette,
  Highlighter,
  Undo,
  Redo,
  RemoveFormatting,
} from 'lucide-react'

interface RichTextEditorProps {
  value?: string
  onChange?: (val: string) => void
  placeholder?: string
  minHeight?: string
  className?: string
}

export function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'বিস্তারিত বিবরণ লিখুন...',
  minHeight = '180px',
  className = '',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const colorInputRef = useRef<HTMLInputElement>(null)
  const bgInputRef = useRef<HTMLInputElement>(null)

  // Sync initial / external value
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      if (value === '' && editorRef.current.innerHTML === '<br>') return
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const executeCommand = (command: string, valueArgument: string | undefined = undefined) => {
    if (editorRef.current) {
      editorRef.current.focus()
      document.execCommand(command, false, valueArgument)
      handleInput()
    }
  }

  const handleInput = () => {
    if (editorRef.current && onChange) {
      const html = editorRef.current.innerHTML
      onChange(html === '<br>' ? '' : html)
    }
  }

  const applyHeading = (tag: string) => {
    executeCommand('formatBlock', tag)
  }

  const handleInsertLink = () => {
    const url = prompt('Enter website link URL:', 'https://')
    if (url && url !== 'https://') {
      executeCommand('createLink', url)
    }
  }

  const handleUnlink = () => {
    executeCommand('unlink')
  }

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    executeCommand('foreColor', e.target.value)
  }

  const handleBgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    executeCommand('hiliteColor', e.target.value)
  }

  const colorPresets = [
    { label: 'Black', color: '#0f172a' },
    { label: 'Blue', color: '#2563eb' },
    { label: 'Green', color: '#059669' },
    { label: 'Red', color: '#dc2626' },
    { label: 'Amber', color: '#d97706' },
    { label: 'Purple', color: '#7c3aed' },
  ]

  return (
    <div className={`rounded-xl border border-border/80 bg-background shadow-xs overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all ${className}`}>
      {/* ── Rich Text Toolbar ── */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border/60 bg-muted/40 p-2 text-foreground">
        {/* Headings Dropdown */}
        <select
          aria-label="Font Heading Level"
          className="h-8 rounded-lg border border-border/60 bg-background px-2 text-xs font-medium text-foreground focus:outline-none"
          onChange={(e) => {
            const val = e.target.value
            if (val.startsWith('h')) {
              applyHeading(val)
            } else {
              applyHeading('p')
            }
          }}
          defaultValue="p"
        >
          <option value="p">Normal Text</option>
          <option value="h1">Title (H1)</option>
          <option value="h2">Heading (H2)</option>
          <option value="h3">Subheading (H3)</option>
        </select>

        <div className="h-4 w-px bg-border/60 mx-1" />

        {/* Text Styling */}
        <button
          type="button"
          title="Bold"
          onClick={() => executeCommand('bold')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted font-bold transition-colors"
        >
          <Bold className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Italic"
          onClick={() => executeCommand('italic')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted italic transition-colors"
        >
          <Italic className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Underline"
          onClick={() => executeCommand('underline')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted underline transition-colors"
        >
          <Underline className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Strikethrough"
          onClick={() => executeCommand('strikeThrough')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted line-through transition-colors"
        >
          <Strikethrough className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-border/60 mx-1" />

        {/* Text Color & Highlight */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Text Color"
            onClick={() => colorInputRef.current?.click()}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors relative"
          >
            <Palette className="h-4 w-4 text-primary" />
            <input
              ref={colorInputRef}
              type="color"
              className="sr-only"
              onChange={handleColorChange}
            />
          </button>

          <button
            type="button"
            title="Highlight Color"
            onClick={() => bgInputRef.current?.click()}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors relative"
          >
            <Highlighter className="h-4 w-4 text-amber-500" />
            <input
              ref={bgInputRef}
              type="color"
              defaultValue="#fef08a"
              className="sr-only"
              onChange={handleBgChange}
            />
          </button>

          {/* Quick Color Presets */}
          <div className="hidden sm:flex items-center gap-1 ml-1">
            {colorPresets.map((preset) => (
              <button
                key={preset.color}
                type="button"
                title={`Color: ${preset.label}`}
                onClick={() => executeCommand('foreColor', preset.color)}
                className="h-4 w-4 rounded-full border border-border/40 hover:scale-110 transition-transform"
                style={{ backgroundColor: preset.color }}
              />
            ))}
          </div>
        </div>

        <div className="h-4 w-px bg-border/60 mx-1" />

        {/* Hyperlinks */}
        <button
          type="button"
          title="Add Link"
          onClick={handleInsertLink}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted text-primary transition-colors"
        >
          <LinkIcon className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Remove Link"
          onClick={handleUnlink}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground transition-colors"
        >
          <Unlink className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-border/60 mx-1" />

        {/* Alignments */}
        <button
          type="button"
          title="Align Left"
          onClick={() => executeCommand('justifyLeft')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <AlignLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Align Center"
          onClick={() => executeCommand('justifyCenter')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <AlignCenter className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Align Right"
          onClick={() => executeCommand('justifyRight')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <AlignRight className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-border/60 mx-1" />

        {/* Bullet Points & Numbered Lists */}
        <button
          type="button"
          title="Bullet List"
          onClick={() => executeCommand('insertUnorderedList')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <List className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Numbered List"
          onClick={() => executeCommand('insertOrderedList')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <ListOrdered className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-border/60 mx-1" />

        {/* Actions */}
        <button
          type="button"
          title="Undo"
          onClick={() => executeCommand('undo')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <Undo className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Redo"
          onClick={() => executeCommand('redo')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          <Redo className="h-4 w-4" />
        </button>

        <button
          type="button"
          title="Clear Formatting"
          onClick={() => executeCommand('removeFormat')}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted text-destructive transition-colors ml-auto"
        >
          <RemoveFormatting className="h-4 w-4" />
        </button>
      </div>

      {/* ── Editable Content Area with CSS list styling ── */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        style={{ minHeight }}
        data-placeholder={placeholder}
        className="relative p-4 text-sm text-foreground focus:outline-none prose max-w-none dark:prose-invert leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_li]:my-1 [&_a]:text-primary [&_a]:underline [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-2.5 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2 [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:text-muted-foreground/60 [&:empty:before]:pointer-events-none"
      />
    </div>
  )
}
