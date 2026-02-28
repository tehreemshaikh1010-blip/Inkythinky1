'use client'

import React from "react"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Trash2, ChevronLeft, Eye } from 'lucide-react'
import { toast } from 'sonner'

const GENRES = [
  'fiction',
  'non-fiction',
  'poetry',
  'science-fiction',
  'fantasy',
  'mystery',
  'biography',
  'self-help',
  'other',
]

interface Chapter {
  _id: string
  title: string
  orderIndex: number
}

interface Book {
  _id: string
  title: string
  genre: string
  description: string
  coverImage?: string
  chapters: Chapter[]
}

export default function BookEditorPage() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()

  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newChapter, setNewChapter] = useState({
    title: '',
    content: '',
  })

  useEffect(() => {
    fetchBook()
  }, [id])

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${id}`)
      if (!response.ok) {
        throw new Error('Book not found')
      }
      const data = await response.json()
      setBook(data)
    } catch (error) {
      console.error('Failed to fetch book:', error)
      toast.error('Failed to load book')
      router.push('/write')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)

    try {
      const response = await fetch(`/api/books/${id}/chapters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newChapter.title,
          content: newChapter.content || '',
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create chapter')
      }

      const chapter = await response.json()

      setBook({
        ...book!,
        chapters: [...(book?.chapters || []), chapter],
      })

      setNewChapter({ title: '', content: '' })
      setIsCreateOpen(false)
      toast.success('Chapter created')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create chapter')
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteChapter = async (chapterId: string) => {
    if (!confirm('Delete this chapter?')) return

    try {
      const response = await fetch(`/api/books/${id}/chapters/${chapterId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete chapter')
      }

      setBook({
        ...book!,
        chapters: book!.chapters.filter((c) => c._id !== chapterId),
      })

      toast.success('Chapter deleted')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete chapter')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p className="text-muted-foreground">Loading book...</p>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Book not found</p>
        <Link href="/write">
          <Button>Back to dashboard</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-6 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/write" className="text-sm hover:text-muted-foreground flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" />
            Back to dashboard
          </Link>
          <Link href={`/book/${id}`}>
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              View book
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-balance">{book.title}</h1>
            <p className="text-muted-foreground">{book.genre}</p>
          </div>

          <Card className="border border-border p-6 bg-secondary">
            <p className="text-sm">{book.description}</p>
          </Card>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Chapters</h2>
                <p className="text-sm text-muted-foreground">
                  {book.chapters.length} {book.chapters.length === 1 ? 'chapter' : 'chapters'}
                </p>
              </div>
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New chapter
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add a chapter</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateChapter} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="chapter-title">Chapter title</Label>
                      <Input
                        id="chapter-title"
                        placeholder="Chapter title"
                        value={newChapter.title}
                        onChange={(e) =>
                          setNewChapter({ ...newChapter, title: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="chapter-content">Chapter content</Label>
                      <Textarea
                        id="chapter-content"
                        placeholder="Start writing your chapter..."
                        value={newChapter.content}
                        onChange={(e) =>
                          setNewChapter({ ...newChapter, content: e.target.value })
                        }
                        className="min-h-32"
                      />
                    </div>
                    <Button type="submit" disabled={creating} className="w-full">
                      {creating ? 'Creating...' : 'Create chapter'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {book.chapters.length === 0 ? (
              <div className="text-center py-12 bg-secondary rounded">
                <p className="text-muted-foreground mb-4">No chapters yet</p>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                  <DialogTrigger asChild>
                    <Button>Create your first chapter</Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            ) : (
              <div className="space-y-2">
                {book.chapters
                  .sort((a, b) => a.orderIndex - b.orderIndex)
                  .map((chapter) => (
                    <Card
                      key={chapter._id}
                      className="border border-border p-4 flex items-center justify-between"
                    >
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/write/book/${id}/chapter/${chapter._id}`}
                          className="hover:underline"
                        >
                          <p className="font-semibold truncate">
                            {chapter.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Chapter {chapter.orderIndex + 1}
                          </p>
                        </Link>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Link href={`/book/${id}/chapter/${chapter.orderIndex}`}>
                          <Button variant="outline" size="sm">
                            Read
                          </Button>
                        </Link>
                        <button
                          onClick={() => handleDeleteChapter(chapter._id)}
                          className="p-2 hover:bg-secondary rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
