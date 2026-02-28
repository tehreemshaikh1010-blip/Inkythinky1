import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Book from '@/lib/models/Book'
import Like from '@/lib/models/Like'
import { getCurrentUser, isValidObjectId } from '@/lib/auth'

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

    // Check if already liked
    const existingLike = await Like.findOne({
      user: user.userId,
      book: id,
    })

    if (existingLike) {
      // Unlike
      await Like.deleteOne({ _id: existingLike._id })
      book.likeCount = Math.max(0, book.likeCount - 1)
      await book.save()

      return NextResponse.json({
        liked: false,
        likeCount: book.likeCount,
      })
    }

    // Like
    const like = new Like({
      user: user.userId,
      book: id,
    })

    await like.save()
    book.likeCount += 1
    await book.save()

    return NextResponse.json({
      liked: true,
      likeCount: book.likeCount,
    })
  } catch (error) {
    console.error('Like error:', error)
    return NextResponse.json(
      { error: 'Failed to update like' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ liked: false })
    }

    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      )
    }

    await connectDB()

    const like = await Like.findOne({
      user: user.userId,
      book: id,
    })

    return NextResponse.json({
      liked: !!like,
    })
  } catch (error) {
    console.error('Get like error:', error)
    return NextResponse.json(
      { liked: false },
      { status: 500 }
    )
  }
}
