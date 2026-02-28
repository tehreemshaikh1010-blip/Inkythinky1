'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Heart, BookOpen, Calendar } from 'lucide-react'
import { toast } from 'sonner'

interface Chapter {
  _id: string
  title: string
  orderIndex: number
}

interface Author {
  _id: string
  username: string
}

interface Book {
  _id: string
  title: string
  description: string
  genre: string
  coverImage?: string
  likeCount: number
  liked?: boolean
  createdAt: string
  author: Author
  chapters: Chapter[]
}

export default function BookPage() {
  const params = useParams()
  const id = params.id as string
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [liking, setLiking] = useState(false)
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    fetchBook()
    checkLiked()
  }, [id])

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${id}`)
      const data = await response.json()
      setBook(data)
    } catch (error) {
      console.error('Failed to fetch book:', error)
      toast.error('Failed to load book')
    } finally {
      setLoading(false)
    }
  }

  const checkLiked = async () => {
    try {
      const response = await fetch(`/api/books/${id}/like`)
      const data = await response.json()
      setLiked(data.liked)
    } catch (error) {
      console.error('Failed to check like status:', error)
    }
  }

  const handleLike = async () => {
    setLiking(true)
    try {
      const response = await fetch(`/api/books/${id}/like`, {
        method: 'POST',
      })

      if (response.status === 401) {
        toast.error('Please log in to like books')
        return
      }

      const data = await response.json()
      setLiked(data.liked)

      if (book) {
        setBook({
          ...book,
          likeCount: data.likeCount,
        })
      }

      toast.success(data.liked ? 'Book liked' : 'Like removed')
    } catch (error) {
      toast.error('Failed to update like')
    } finally {
      setLiking(false)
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
        <Link href="/books">
          <Button>Back to books</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-6 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            inky thinky
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/books" className="text-sm hover:text-muted-foreground">
              Books
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Log in
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
              <div className="flex-1 space-y-4">
                <h1 className="text-4xl font-bold text-balance">{book.title}</h1>
                <div className="flex items-center gap-4">
                  <Link
                    href={`/u/${book.author.username}`}
                    className="hover:underline"
                  >
                    <span className="text-muted-foreground">by</span>{' '}
                    <span className="font-semibold">{book.author.username}</span>
                  </Link>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(book.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                  {book.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-sm bg-secondary text-secondary-foreground px-3 py-1 rounded">
                {book.genre}
              </span>
              <button
                onClick={handleLike}
                disabled={liking}
                className={`flex items-center gap-2 px-4 py-2 border border-border rounded hover:bg-secondary transition-colors ${
                  liked ? 'bg-secondary' : ''
                }`}
              >
                <Heart
                  className="w-4 h-4"
                  fill={liked ? 'currentColor' : 'none'}
                />
                <span className="text-sm">{book.likeCount}</span>
              </button>
            </div>
          </div>

          {book.chapters && book.chapters.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <h2 className="text-xl font-bold">
                  Chapters ({book.chapters.length})
                </h2>
              </div>
              <div className="grid gap-3">
                {book.chapters.map((chapter) => (
                  <Link
                    key={chapter._id}
                    href={`/book/${book._id}/chapter/${chapter.orderIndex}`}
                  >
                    <Card className="border border-border p-4 hover:bg-secondary transition-colors cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{chapter.title}</p>
                          <p className="text-sm text-muted-foreground">
                            Chapter {chapter.orderIndex + 1}
                          </p>
                        </div>
                        <span className="text-sm text-muted-foreground">→</span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 bg-secondary rounded">
              <p className="text-muted-foreground">No chapters yet</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
