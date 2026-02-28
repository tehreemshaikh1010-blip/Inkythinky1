import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IChapter extends Document {
  book: Types.ObjectId
  title: string
  content: string
  orderIndex: number
  createdAt: Date
  updatedAt: Date
}

const chapterSchema = new Schema<IChapter>(
  {
    book: {
      type: Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    title: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
      default: '',
    },
    orderIndex: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
)

chapterSchema.index({ book: 1, orderIndex: 1 })

export default mongoose.models.Chapter || mongoose.model<IChapter>('Chapter', chapterSchema)
