import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Book from '@/lib/models/Book'
import Chapter from '@/lib/models/Chapter'
import { getCurrentUser, isValidObjectId } from '@/lib/auth'
import { z } from 'zod'

const createChapterSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().optional().default(''),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const validation = createChapterSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    // Get next order index
    const lastChapter = await Chapter.findOne({ book: id }).sort({ orderIndex: -1 })
    const orderIndex = lastChapter ? lastChapter.orderIndex + 1 : 0

    const chapter = new Chapter({
      book: id,
      title: validation.data.title,
      content: validation.data.content || '',
      orderIndex,
    })

    await chapter.save()

    return NextResponse.json(chapter, { status: 201 })
  } catch (error) {
    console.error('Create chapter error:', error)
    return NextResponse.json(
      { error: 'Failed to create chapter' },
      { status: 500 }
    )
  }
}
