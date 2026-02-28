'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Heart, Search } from 'lucide-react'

const GENRES = [
  { value: 'fiction', label: 'Fiction' },
  { value: 'non-fiction', label: 'Non-fiction' },
  { value: 'poetry', label: 'Poetry' },
  { value: 'science-fiction', label: 'Science Fiction' },
  { value: 'fantasy', label: 'Fantasy' },
  { value: 'mystery', label: 'Mystery' },
  { value: 'biography', label: 'Biography' },
  { value: 'self-help', label: 'Self-help' },
  { value: 'other', label: 'Other' },
]

interface Book {
  _id: string
  title: string
  description: string
  genre: string
  likeCount: number
  author: {
    _id: string
    username: string
  }
}

export default function BooksPage() {
  const router = useRouter()
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [limit, setLimit] = useState(12)

  useEffect(() => {
    fetchBooks()
  }, [search, genre, page])

  const fetchBooks = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (genre) params.append('genre', genre)
      params.append('page', page.toString())

      const response = await fetch(`/api/books?${params}`)
      const data = await response.json()

      setBooks(data.books)
      setTotal(data.pagination.total)
      setLimit(data.pagination.limit)
    } catch (error) {
      console.error('Failed to fetch books:', error)
    } finally {
      setLoading(false)
    }
  }

  const pages = Math.ceil(total / limit)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-6 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            inky thinky
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline" size="sm">
                Log in
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold">Discover books</h1>
            <p className="text-muted-foreground">
              Browse the latest published works from our community
            </p>
          </div>

          <div className="flex gap-4 flex-col md:flex-row">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search by title or author..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-10"
              />
            </div>
            <Select value={genre || 'all'} onValueChange={(value) => {
              setGenre(value === 'all' ? '' : value)
              setPage(1)
            }}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="All genres" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  All genres
                </SelectItem>
                {GENRES.map((g) => (
                  <SelectItem key={g.value} value={g.value}>
                    {g.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading books...</p>
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No books found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((book) => (
                  <Card
                    key={book._id}
                    className="border border-border p-6 h-full hover:bg-secondary transition-colors cursor-pointer flex flex-col"
                    onClick={() => router.push(`/book/${book._id}`)}
                  >
                    <div className="flex-1 space-y-3 mb-4">
                      <h3 className="font-bold text-lg line-clamp-2">{book.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        by{' '}
                        <Link
                          href={`/u/${book.author.username}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-foreground hover:underline"
                        >
                          {book.author.username}
                        </Link>
                      </p>
                      <p className="text-sm line-clamp-3">{book.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">
                        {book.genre}
                      </span>
                      <div className="flex items-center gap-1 text-sm">
                        <Heart className="w-4 h-4" />
                        {book.likeCount}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-8">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {pages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page === pages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
