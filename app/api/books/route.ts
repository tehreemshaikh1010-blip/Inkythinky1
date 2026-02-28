import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Book from '@/lib/models/Book'
import { getCurrentUser, isValidObjectId } from '@/lib/auth'
import { z } from 'zod'

const createBookSchema = z.object({
  title: z.string().min(1).max(200),
  genre: z.enum([
    'fiction',
    'non-fiction',
    'poetry',
    'science-fiction',
    'fantasy',
    'mystery',
    'biography',
    'self-help',
    'other',
  ]),
  description: z.string().min(1).max(1000),
  coverImage: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const genre = searchParams.get('genre') || ''
    const authorId = searchParams.get('author') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = 12

    let query: Record<string, unknown> = {}

    if (search) {
      query.$text = { $search: search }
    }

    if (genre) {
      query.genre = genre
    }

    if (authorId && isValidObjectId(authorId)) {
      query.author = authorId
    }

    const skip = (page - 1) * limit
    const books = await Book.find(query)
      .populate('author', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const total = await Book.countDocuments(query)

    return NextResponse.json({
      books,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get books error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch books' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const body = await request.json()
    const validation = createBookSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    const book = new Book({
      ...validation.data,
      author: user.userId,
    })

    await book.save()
    await book.populate('author', 'username')

    return NextResponse.json(book, { status: 201 })
  } catch (error) {
    console.error('Create book error:', error)
    return NextResponse.json(
      { error: 'Failed to create book' },
      { status: 500 }
    )
  }
}
