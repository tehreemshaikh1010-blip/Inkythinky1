'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/hooks/useAuth'

export default function Home() {
  const { user, loading, logout } = useAuth()

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-6 px-6 md:px-12">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            inky thinky
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/books" className="text-sm hover:text-muted-foreground">
              Books
            </Link>
            {!loading && (
              user ? (
                <div className="flex items-center gap-4">
                  <Link href="/write" className="text-sm hover:text-muted-foreground">
                    Dashboard
                  </Link>
                  <Link href={`/u/${user.username}`} className="text-sm hover:text-muted-foreground">
                    {user.username}
                  </Link>
                  <Button variant="outline" size="sm" onClick={logout}>
                    Log out
                  </Button>
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Log in
                  </Button>
                </Link>
              )
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 md:py-32">
        <div className="max-w-2xl text-center space-y-8">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight text-balance">
            Publish your thoughts
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl mx-auto text-balance">
            A minimal, calm place to write and share digital books. No distractions, just your words.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            {!loading && (
              user ? (
                <>
                  <Link href="/write">
                    <Button size="lg">
                      Go to dashboard
                    </Button>
                  </Link>
                  <Link href="/books">
                    <Button size="lg" variant="outline">
                      Explore books
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/register">
                    <Button size="lg">
                      Start writing
                    </Button>
                  </Link>
                  <Link href="/books">
                    <Button size="lg" variant="outline">
                      Explore books
                    </Button>
                  </Link>
                </>
              )
            )}
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full">
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-base">Simple</h3>
            <p className="text-sm text-muted-foreground">
              No settings, no themes, no fuss. Just write.
            </p>
          </div>
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-base">Structured</h3>
            <p className="text-sm text-muted-foreground">
              Books contain chapters. Everything is organized.
            </p>
          </div>
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-base">Public</h3>
            <p className="text-sm text-muted-foreground">
              All content is discoverable. Share your work.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-6 px-6 md:px-12 text-center text-sm text-muted-foreground">
        <p>inky thinky — a minimal publishing platform</p>
      </footer>
    </div>
  )
}
