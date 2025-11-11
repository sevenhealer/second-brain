import mongoose, { Document, Schema } from 'mongoose';

export interface ILink extends Document {
  _id: mongoose.Types.ObjectId;
  hash: string;
  userId: mongoose.Types.ObjectId;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const linkSchema = new Schema<ILink>(
  {
    hash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// TTL index - MongoDB will automatically delete expired documents
linkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LinkModel = mongoose.model<ILink>('Link', linkSchema);
