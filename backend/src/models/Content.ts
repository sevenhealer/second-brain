import mongoose, { Document, Schema } from 'mongoose';

export interface IContent extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  link: string;
  type: 'article' | 'video' | 'bookmark' | 'note' | 'research-paper' | 
        'tweet' | 'reddit' | 'podcast' | 'code-snippet' | 'image' | 
        'document' | 'course';
  tags: string[];
  description?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'to-read' | 'reading' | 'completed';
  platform?: 'youtube' | 'twitter' | 'reddit' | 'github' | 'medium' | 'other';
  readingTime?: number;
  userId: mongoose.Types.ObjectId;
  
  // NEW: Additional useful fields
  isFavorite?: boolean;          // Star/favorite items
  isArchived?: boolean;          // Archive completed items
  lastAccessedAt?: Date;         // Track when last viewed
  accessCount?: number;          // Track view count
  
  // NEW: Metadata for embeds
  metadata?: {
    image?: string;              // Thumbnail/preview image
    embedHtml?: string;          // oEmbed HTML
    author?: string;             // Content author
    siteName?: string;           // Source site name
  };

  embedding?: number[];
  
  createdAt: Date;
  updatedAt: Date;
}

const contentSchema = new Schema<IContent>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be less than 200 characters'],
    },
    link: {
      type: String,
      required: [true, 'Link is required'],
      trim: true,
      validate: {
        validator: function(v: string) {
          // Basic URL validation
          try {
            new URL(v);
            return true;
          } catch {
            return false;
          }
        },
        message: 'Please enter a valid URL'
      }
    },
    type: {
      type: String,
      enum: {
        values: [
          'article',
          'video',
          'bookmark',
          'note',
          'research-paper',
          'tweet',
          'reddit',
          'podcast',
          'code-snippet',
          'image',
          'document',
          'course',
        ],
        message: '{VALUE} is not a valid content type',
      },
      default: 'bookmark',
      required: true,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    description: {
      type: String,
      maxlength: [500, 'Description must be less than 500 characters'],
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority',
      },
      default: 'medium',
    },
    status: {
      type: String,
      enum: {
        values: ['to-read', 'reading', 'completed'],
        message: '{VALUE} is not a valid status',
      },
      default: 'to-read',
    },
    platform: {
      type: String,
      enum: {
        values: ['youtube', 'twitter', 'reddit', 'github', 'medium', 'other'],
        message: '{VALUE} is not a valid platform',
      },
    },
    readingTime: {
      type: Number,
      min: [1, 'Reading time must be at least 1 minute'],
      max: [1000, 'Reading time must be less than 1000 minutes'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    
    // NEW FIELDS
    isFavorite: {
      type: Boolean,
      default: false,
      index: true, // For quick filtering of favorites
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true, // For filtering archived items
    },
    lastAccessedAt: {
      type: Date,
      default: null,
    },
    accessCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    
    // Metadata for rich previews
    metadata: {
      image: String,
      embedHtml: String,
      author: String,
      siteName: String,
    },
  },
  { 
    timestamps: true,
    // NEW: Optimize query performance
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Text search index (your existing one is good!)
contentSchema.index({ 
  title: 'text', 
  description: 'text', 
  tags: 'text' 
}, {
  weights: {
    title: 10,
    tags: 5,
    description: 1
  },
  name: 'content_text_search'
});

// Existing indexes (all good!)
contentSchema.index({ userId: 1, createdAt: -1 });
contentSchema.index({ userId: 1, tags: 1 });
contentSchema.index({ userId: 1, type: 1 });
contentSchema.index({ userId: 1, status: 1 });
contentSchema.index({ userId: 1, priority: 1 });
contentSchema.index({ userId: 1, platform: 1 });

// NEW: Compound indexes for common queries
contentSchema.index({ userId: 1, isFavorite: 1, createdAt: -1 }); // Favorites view
contentSchema.index({ userId: 1, isArchived: 1, createdAt: -1 }); // Archive view
contentSchema.index({ userId: 1, status: 1, priority: 1 }); // Reading list with priority

// NEW: Virtual for checking if content is new (< 7 days old)
contentSchema.virtual('isNew').get(function() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return this.createdAt > sevenDaysAgo;
});

// NEW: Method to increment access count
contentSchema.methods.recordAccess = async function() {
  this.accessCount = (this.accessCount || 0) + 1;
  this.lastAccessedAt = new Date();
  await this.save();
};

// NEW: Static method to get trending content
contentSchema.statics.getTrending = async function(userId: mongoose.Types.ObjectId, limit = 10) {
  return this.find({ userId })
    .sort({ accessCount: -1, createdAt: -1 })
    .limit(limit);
};

// NEW: Pre-save hook to auto-detect platform if not set
contentSchema.pre('save', function(next) {
  if (!this.platform && this.link) {
    const url = this.link.toLowerCase();
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      this.platform = 'youtube';
    } else if (url.includes('twitter.com') || url.includes('x.com')) {
      this.platform = 'twitter';
    } else if (url.includes('reddit.com')) {
      this.platform = 'reddit';
    } else if (url.includes('github.com')) {
      this.platform = 'github';
    } else if (url.includes('medium.com')) {
      this.platform = 'medium';
    } else {
      this.platform = 'other';
    }
  }
  next();
});

export const ContentModel = mongoose.model<IContent>('Content', contentSchema);
