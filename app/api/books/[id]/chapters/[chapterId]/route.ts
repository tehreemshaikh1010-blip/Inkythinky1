import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Book from '@/lib/models/Book'
import Chapter from '@/lib/models/Chapter'
import { getCurrentUser, isValidObjectId } from '@/lib/auth'
import { z } from 'zod'

const updateChapterSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; chapterId: string }> }
) {
  try {
    const { id, chapterId } = await params

    if (!isValidObjectId(id) || !isValidObjectId(chapterId)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
        { status: 400 }
      )
    }

    await connectDB()

    const chapter = await Chapter.findOne({
      _id: chapterId,
      book: id,
    }).lean()

    if (!chapter) {
      return NextResponse.json(
        { error: 'Chapter not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(chapter)
  } catch (error) {
    console.error('Get chapter error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chapter' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; chapterId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id, chapterId } = await params

    if (!isValidObjectId(id) || !isValidObjectId(chapterId)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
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

    const chapter = await Chapter.findOne({
      _id: chapterId,
      book: id,
    })

    if (!chapter) {
      return NextResponse.json(
        { error: 'Chapter not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const validation = updateChapterSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    Object.assign(chapter, validation.data)
    await chapter.save()

    return NextResponse.json(chapter)
  } catch (error) {
    console.error('Update chapter error:', error)
    return NextResponse.json(
      { error: 'Failed to update chapter' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; chapterId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id, chapterId } = await params

    if (!isValidObjectId(id) || !isValidObjectId(chapterId)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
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

    const chapter = await Chapter.findOne({
      _id: chapterId,
      book: id,
    })

    if (!chapter) {
      return NextResponse.json(
        { error: 'Chapter not found' },
        { status: 404 }
      )
    }

    await Chapter.deleteOne({ _id: chapterId })

    // Reorder remaining chapters
    await Chapter.updateMany(
      {
        book: id,
        orderIndex: { $gt: chapter.orderIndex },
      },
      {
        $inc: { orderIndex: -1 },
      }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete chapter error:', error)
    return NextResponse.json(
      { error: 'Failed to delete chapter' },
      { status: 500 }
    )
  }
}
