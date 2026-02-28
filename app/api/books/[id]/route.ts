import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Book from '@/lib/models/Book'
import Chapter from '@/lib/models/Chapter'
import { getCurrentUser, isValidObjectId } from '@/lib/auth'
import { z } from 'zod'

const updateBookSchema = z.object({
  title: z.string().min(1).max(200).optional(),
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
  ]).optional(),
  description: z.string().min(1).max(1000).optional(),
  coverImage: z.string().optional(),
})

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      )
    }

    await connectDB()

    const book = await Book.findById(id)
      .populate('author', 'username')
      .lean()

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      )
    }

    const chapters = await Chapter.find({ book: id })
      .sort({ orderIndex: 1 })
      .lean()

    return NextResponse.json({
      ...book,
      chapters,
    })
  } catch (error) {
    console.error('Get book error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch book' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      )
    }

    await connectDB()

    const book = await Book.findById(id)

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      )
    }

    if (book.author.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validation = updateBookSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    Object.assign(book, validation.data)
    await book.save()
    await book.populate('author', 'username')

    return NextResponse.json(book)
  } catch (error) {
    console.error('Update book error:', error)
    return NextResponse.json(
      { error: 'Failed to update book' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      )
    }

    await connectDB()

    const book = await Book.findById(id)

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      )
    }

    if (book.author.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    await Chapter.deleteMany({ book: id })
    await Book.deleteOne({ _id: id })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete book error:', error)
    return NextResponse.json(
      { error: 'Failed to delete book' },
      { status: 500 }
    )
  }
}
