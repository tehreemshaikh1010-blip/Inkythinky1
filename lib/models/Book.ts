import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IBook extends Document {
  title: string
  author: Types.ObjectId
  genre: string
  description: string
  coverImage?: string
  likeCount: number
  createdAt: Date
  updatedAt: Date
}

const bookSchema = new Schema<IBook>(
  {
    title: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 200,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    genre: {
      type: String,
      required: true,
      enum: [
        'fiction',
        'non-fiction',
        'poetry',
        'science-fiction',
        'fantasy',
        'mystery',
        'biography',
        'self-help',
        'other',
      ],
    },
    description: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 1000,
    },
    coverImage: {
      type: String,
      default: null,
    },
    likeCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)

bookSchema.index({ author: 1 })
bookSchema.index({ title: 'text', genre: 1 })

export default mongoose.models.Book || mongoose.model<IBook>('Book', bookSchema)
