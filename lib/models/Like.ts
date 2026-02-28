import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ILike extends Document {
  user: Types.ObjectId
  book: Types.ObjectId
  createdAt: Date
}

const likeSchema = new Schema<ILike>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
  },
  { timestamps: true }
)

likeSchema.index({ user: 1, book: 1 }, { unique: true })
likeSchema.index({ book: 1 })

export default mongoose.models.Like || mongoose.model<ILike>('Like', likeSchema)
