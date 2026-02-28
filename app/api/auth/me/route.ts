import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import User from '@/lib/models/User'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { user: null },
        { status: 200 }
      )
    }

    await connectDB()
    const userDoc = await User.findById(user.userId).select('-passwordHash').lean()

    if (!userDoc) {
      return NextResponse.json(
        { user: null },
        { status: 200 }
      )
    }

    return NextResponse.json({
      user: {
        id: userDoc._id,
        email: userDoc.email,
        username: userDoc.username,
      },
    })
  } catch (error) {
    console.error('Get current user error:', error)
    return NextResponse.json(
      { user: null },
      { status: 200 }
    )
  }
}
