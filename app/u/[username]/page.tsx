'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Heart } from 'lucide-react'
import { toast } from 'sonner'

interface Book {
  _id: string
  title: string
  description: string
  genre: string
  likeCount: number
}

interface User {
  id: string
  username: string
  email: string
  createdAt: string
}

interface ProfileData {
  user: User
  books: Book[]
  bookCount: number
}

export default function UserProfilePage() {
  const params = useParams()
  const username = params.username as string

  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUserProfile()
  }, [username])

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`/api/users/${username}`)
      const profileData = await response.json()
      setData(profileData)
    } catch (error) {
      console.error('Failed to fetch user profile:', error)
      toast.error('Failed to load user profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">User not found</p>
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
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="space-y-4">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold">{data.user.username}</h1>
              <p className="text-muted-foreground">
                Member since {new Date(data.user.createdAt).toLocaleDateString()}
              </p>
            </div>
            <p className="text-lg text-muted-foreground">
              {data.bookCount} {data.bookCount === 1 ? 'book' : 'books'} published
            </p>
          </div>

          {data.books.length > 0 ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Published works</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.books.map((book) => (
                  <Link key={book._id} href={`/book/${book._id}`}>
                    <Card className="border border-border p-6 h-full hover:bg-secondary transition-colors cursor-pointer flex flex-col">
                      <div className="flex-1 space-y-3 mb-4">
                        <h3 className="font-bold text-lg line-clamp-2">
                          {book.title}
                        </h3>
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
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 bg-secondary rounded">
              <p className="text-muted-foreground">
                {data.user.username} hasn't published any books yet
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
