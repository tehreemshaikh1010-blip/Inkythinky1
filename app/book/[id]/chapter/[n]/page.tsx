'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Chapter {
  _id: string
  title: string
  content: string
  orderIndex: number
}

interface Book {
  _id: string
  title: string
  chapters: Chapter[]
  author: {
    username: string
  }
}

export default function ChapterPage() {
  const params = useParams()
  const id = params.id as string
  const n = parseInt(params.n as string)

  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBook()
  }, [id])

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${id}`)
      const data = await response.json()
      setBook(data)
    } catch (error) {
      console.error('Failed to fetch book:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p className="text-muted-foreground">Loading chapter...</p>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Book not found</p>
        <Link href="/books">
          <Button>Back to books</Button>
        </Link>
      </div>
    )
  }

  const chapter = book.chapters?.find((c) => c.orderIndex === n)

  if (!chapter) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Chapter not found</p>
        <Link href={`/book/${id}`}>
          <Button>Back to book</Button>
        </Link>
      </div>
    )
  }

  const prevChapter = n > 0 ? n - 1 : null
  const nextChapter = n < (book.chapters?.length ?? 0) - 1 ? n + 1 : null

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-6 px-6 md:px-12 sticky top-0 bg-background">
        <div className="max-w-4xl mx-auto">
          <Link href={`/book/${id}`} className="text-sm hover:text-muted-foreground flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" />
            Back to book
          </Link>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Chapter {chapter.orderIndex + 1} of {book.chapters?.length}
            </p>
            <h1 className="text-4xl font-bold text-balance">{chapter.title}</h1>
            <p className="text-muted-foreground">
              From <Link href={`/u/${book.author.username}`} className="hover:underline font-semibold">{book.author.username}</Link>'s{' '}
              <Link href={`/book/${id}`} className="hover:underline font-semibold">
                {book.title}
              </Link>
            </p>
          </div>

          <div className="prose prose-invert max-w-none whitespace-pre-wrap leading-relaxed text-foreground">
            {chapter.content}
          </div>

          <div className="flex items-center justify-between gap-4 pt-12 border-t border-border">
            {prevChapter !== null ? (
              <Link href={`/book/${id}/chapter/${prevChapter}`}>
                <Button variant="outline">
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous chapter
                </Button>
              </Link>
            ) : (
              <div />
            )}

            {nextChapter !== null ? (
              <Link href={`/book/${id}/chapter/${nextChapter}`}>
                <Button>
                  Next chapter
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            ) : (
              <Button disabled>The End</Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
