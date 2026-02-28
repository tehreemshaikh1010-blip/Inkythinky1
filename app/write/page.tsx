'use client'

import React from "react"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, BookOpen, Trash2, LogOut } from 'lucide-react'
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

interface Book {
  _id: string
  title: string
  description: string
  genre: string
  chapters: { _id: string }[]
}

export default function WritePage() {
  const router = useRouter()
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    genre: 'fiction',
    description: '',
  })

  useEffect(() => {
    fetchBooks()
  }, [])

  const fetchBooks = async () => {
    try {
      const response = await fetch('/api/books?author=me')
      if (response.status === 401) {
        router.push('/login')
        return
      }

      // Fetch all books and filter for current user
      const data = await response.json()
      setBooks(data.books || [])
    } catch (error) {
      console.error('Failed to fetch books:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create book')
      }

      const newBook = await response.json()
      setBooks([newBook, ...books])
      setFormData({ title: '', genre: 'fiction', description: '' })
      setIsOpen(false)
      toast.success('Book created successfully')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create book')
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('Are you sure? This cannot be undone.')) return

    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete book')
      }

      setBooks(books.filter((b) => b._id !== bookId))
      toast.success('Book deleted')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete book')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      toast.success('Logged out')
      router.push('/')
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-6 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            inky thinky
          </Link>
          <nav className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Your books</span>
            <button
              onClick={handleLogout}
              className="text-sm hover:text-muted-foreground flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Your books</h1>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New book
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create a new book</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateBook} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      placeholder="Book title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="genre">Genre</Label>
                    <Select
                      value={formData.genre}
                      onValueChange={(value) =>
                        setFormData({ ...formData, genre: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GENRES.map((g) => (
                          <SelectItem key={g} value={g}>
                            {g.charAt(0).toUpperCase() + g.slice(1).replace('-', ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Brief description of your book"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      required
                    />
                  </div>

                  <Button type="submit" disabled={creating} className="w-full">
                    {creating ? 'Creating...' : 'Create book'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading your books...</p>
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-12 bg-secondary rounded">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">You haven't created any books yet</p>
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button>Create your first book</Button>
                </DialogTrigger>
              </Dialog>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <Card
                  key={book._id}
                  className="border border-border p-6 flex flex-col"
                >
                  <div className="flex-1 space-y-3 mb-4">
                    <h3 className="font-bold text-lg line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {book.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {book.chapters?.length || 0} chapters
                    </p>
                  </div>
                  <div className="flex gap-2 pt-4 border-t border-border">
                    <Link href={`/write/book/${book._id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        Edit
                      </Button>
                    </Link>
                    <button
                      onClick={() => handleDeleteBook(book._id)}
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
      </main>
    </div>
  )
}
