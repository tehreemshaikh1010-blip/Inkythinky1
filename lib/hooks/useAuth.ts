'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface User {
  id: string
  email: string
  username: string
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is authenticated by making a request
    // The server will check the cookie
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me')
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        }
      } catch (error) {
        console.error('Failed to check auth:', error)
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  const register = useCallback(
    async (email: string, username: string, password: string) => {
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, username, password }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Registration failed')
        }

        const data = await response.json()
        setUser(data.user)
        toast.success('Account created successfully')
        router.push('/write')
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Registration failed')
        throw error
      }
    },
    [router]
  )

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Login failed')
        }

        const data = await response.json()
        setUser(data.user)
        toast.success('Logged in successfully')
        router.push('/write')
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Login failed')
        throw error
      }
    },
    [router]
  )

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      })
      setUser(null)
      toast.success('Logged out successfully')
      router.push('/')
    } catch (error) {
      toast.error('Logout failed')
    }
  }, [router])

  return {
    user,
    loading,
    register,
    login,
    logout,
    isAuthenticated: !!user,
  }
}
