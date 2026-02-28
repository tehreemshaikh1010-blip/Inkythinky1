'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ChevronLeft, Save } from 'lucide-react'
import { toast } from 'sonner'

interface Chapter {
  _id: string
  title: string
  content: string
  orderIndex: number
}

export default function ChapterEditorPage() {
  const params = useParams()
  const id = params.id as string
  const chapterId = params.chapterId as string
  const router = useRouter()

  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const autosaveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    fetchChapter()
  }, [id, chapterId])

  useEffect(() => {
    // Autosave on content change
    if (!hasChanges) return

    if (autosaveTimeoutRef.current) {
      clearTimeout(autosaveTimeoutRef.current)
    }

    autosaveTimeoutRef.current = setTimeout(() => {
      saveChapter()
    }, 2000)

    return () => {
      if (autosaveTimeoutRef.current) {
        clearTimeout(autosaveTimeoutRef.current)
      }
    }
  }, [title, content])

  const fetchChapter = async () => {
    try {
      const response = await fetch(`/api/books/${id}/chapters/${chapterId}`)
      if (!response.ok) {
        throw new Error('Chapter not found')
      }
      const data = await response.json()
      setChapter(data)
      setTitle(data.title)
      setContent(data.content)
      setHasChanges(false)
    } catch (error) {
      console.error('Failed to fetch chapter:', error)
      toast.error('Failed to load chapter')
      router.push(`/write/book/${id}`)
    } finally {
      setLoading(false)
    }
  }

  const saveChapter = async () => {
    if (!hasChanges) return

    setSaving(true)

    try {
      const response = await fetch(`/api/books/${id}/chapters/${chapterId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save chapter')
      }

      setHasChanges(false)
      toast.success('Chapter saved')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save chapter')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveClick = async () => {
    await saveChapter()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p className="text-muted-foreground">Loading chapter...</p>
      </div>
    )
  }

  if (!chapter) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Chapter not found</p>
        <Link href={`/write/book/${id}`}>
          <Button>Back to book</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-4 px-6 md:px-12 sticky top-0 bg-background">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link href={`/write/book/${id}`} className="text-sm hover:text-muted-foreground flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" />
            Back to book
          </Link>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <span className="text-xs text-muted-foreground">
                {saving ? 'Saving...' : 'Autosaving enabled'}
              </span>
            )}
            <Button
              size="sm"
              onClick={handleSaveClick}
              disabled={!hasChanges || saving}
            >
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-12 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <label className="block text-sm text-muted-foreground mb-2">
              Chapter title
            </label>
            <Input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setHasChanges(true)
              }}
              placeholder="Chapter title"
              className="text-lg font-semibold"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">
              Chapter content
            </label>
            <Textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value)
                setHasChanges(true)
              }}
              placeholder="Start writing your chapter..."
              className="min-h-96 font-mono text-sm leading-relaxed resize-none"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {content.length} characters • {content.split(/\s+/).filter(Boolean).length} words
            </p>
          </div>

          <div className="flex gap-4">
            <Button onClick={handleSaveClick} disabled={!hasChanges || saving}>
              Save chapter
            </Button>
            <Link href={`/book/${id}/chapter/${chapter.orderIndex}`}>
              <Button variant="outline">Preview</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
