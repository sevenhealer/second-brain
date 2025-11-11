import { Request, Response } from 'express';
import { ContentModel } from '../models/Content.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import { metadataService } from '../services/metadata.service.js';


// Helper: Auto-detect platform from URL
const detectPlatform = (url: string): string | undefined => {
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) return 'youtube';
  if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) return 'twitter';
  if (lowerUrl.includes('reddit.com')) return 'reddit';
  if (lowerUrl.includes('github.com')) return 'github';
  if (lowerUrl.includes('medium.com')) return 'medium';
  return 'other';
};

// Helper: Auto-suggest tags based on URL and title
const suggestTags = (url: string, title: string, type: string): string[] => {
  const suggestions: string[] = [];
  const lowerTitle = title.toLowerCase();
  const lowerUrl = url.toLowerCase();

  // Platform-based suggestions
  if (lowerUrl.includes('youtube')) suggestions.push('video', 'youtube');
  if (lowerUrl.includes('github')) suggestions.push('code', 'github', 'open-source');
  if (lowerUrl.includes('twitter') || lowerUrl.includes('x.com')) suggestions.push('tweet', 'twitter');
  if (lowerUrl.includes('reddit')) suggestions.push('reddit', 'discussion');
  if (lowerUrl.includes('medium')) suggestions.push('article', 'blog');
  if (lowerUrl.includes('stackoverflow')) suggestions.push('code', 'solution', 'reference');

  // Title-based suggestions
  if (lowerTitle.includes('tutorial')) suggestions.push('tutorial', 'learning');
  if (lowerTitle.includes('guide')) suggestions.push('guide', 'documentation');
  if (lowerTitle.includes('interview')) suggestions.push('interview', 'career');
  if (lowerTitle.includes('react')) suggestions.push('react', 'frontend', 'javascript');
  if (lowerTitle.includes('python')) suggestions.push('python', 'programming');
  if (lowerTitle.includes('api')) suggestions.push('api', 'backend', 'development');
  if (lowerTitle.includes('typescript')) suggestions.push('typescript', 'javascript');
  if (lowerTitle.includes('node')) suggestions.push('nodejs', 'backend');
  if (lowerTitle.includes('course')) suggestions.push('course', 'learning');
  if (lowerTitle.includes('machine learning') || lowerTitle.includes('ml')) suggestions.push('machine-learning', 'ai');

  // Type-based suggestions
  if (type === 'video') suggestions.push('video', 'tutorial');
  if (type === 'article') suggestions.push('article', 'reading');
  if (type === 'code-snippet') suggestions.push('code', 'reference');
  if (type === 'research-paper') suggestions.push('research', 'academic');

  return [...new Set(suggestions)].slice(0, 5);
};

// Create content
export const createContent = asyncHandler(async (req: Request, res: Response) => {
  const { title, link, type, tags, description, priority, status, platform, readingTime } = req.body;
  const userId = req.userId!;

  const detectedPlatform = platform || detectPlatform(link);

  const content = await ContentModel.create({
    title,
    link,
    type,
    tags: tags || [],
    description,
    priority: priority || 'medium',
    status: status || 'to-read',
    platform: detectedPlatform,
    readingTime,
    userId,
  });

  const tagSuggestions = suggestTags(link, title, type);

  res.status(201).json({
    success: true,
    message: 'Content added successfully',
    data: {
      content,
      suggestedTags: tagSuggestions,
    },
  });
});

// Get all contents with filters
export const getContents = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { type, tag, priority, status, platform, search } = req.query;

  const query: any = { userId };

  if (type) query.type = type;
  if (tag) query.tags = tag;
  if (priority) query.priority = priority;
  if (status) query.status = status;
  if (platform) query.platform = platform;

  if (search && typeof search === 'string') {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const contents = await ContentModel.find(query)
    .sort({ createdAt: -1 })
    .populate('userId', 'username');

  res.json({
    success: true,
    data: {
      contents,
      count: contents.length,
    },
  });
});

// Get single content by ID
export const getContentById = asyncHandler(async (req: Request, res: Response) => {
  const { contentId } = req.params;
  const userId = req.userId!;

  const content = await ContentModel.findOne({
    _id: contentId,
    userId,
  }).populate('userId', 'username');

  if (!content) {
    throw new AppError('Content not found', 404);
  }

  res.json({
    success: true,
    data: content,
  });
});

// Update content
export const updateContent = asyncHandler(async (req: Request, res: Response) => {
  const { contentId, ...updates } = req.body;
  const userId = req.userId!;

  const content = await ContentModel.findOneAndUpdate(
    { _id: contentId, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!content) {
    throw new AppError('Content not found or unauthorized', 404);
  }

  res.json({
    success: true,
    message: 'Content updated successfully',
    data: content,
  });
});

// Delete content
export const deleteContent = asyncHandler(async (req: Request, res: Response) => {
  const { contentId } = req.params;
  const userId = req.userId!;

  const result = await ContentModel.deleteOne({
    _id: contentId,
    userId,
  });

  if (result.deletedCount === 0) {
    throw new AppError('Content not found or unauthorized', 404);
  }

  res.json({
    success: true,
    message: 'Content deleted successfully',
  });
});

// Get all tags with count
export const getAllTags = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;

  const contents = await ContentModel.find({ userId }).select('tags');

  const tagCount: { [key: string]: number } = {};
  contents.forEach((content) => {
    content.tags.forEach((tag) => {
      tagCount[tag] = (tagCount[tag] || 0) + 1;
    });
  });

  const tags = Object.entries(tagCount)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  res.json({
    success: true,
    data: tags,
  });
});

// Get contents by specific tag
export const getContentsByTag = asyncHandler(async (req: Request, res: Response) => {
  const { tag } = req.params;
  const userId = req.userId!;

  const contents = await ContentModel.find({
    userId,
    tags: tag,
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      tag,
      contents,
      count: contents.length,
    },
  });
});

// Get tag suggestions
export const getTagSuggestions = asyncHandler(async (req: Request, res: Response) => {
  const { url, title, type } = req.query;

  if (!url || !title || !type) {
    throw new AppError('URL, title, and type are required', 400);
  }

  const suggestions = suggestTags(
    url as string,
    title as string,
    type as string
  );

  res.json({
    success: true,
    data: {
      suggestions,
    },
  });
});

// Get statistics
export const getStatistics = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;

  const [totalContents, byType, byStatus, byPriority, topTags] = await Promise.all([
    ContentModel.countDocuments({ userId }),
    ContentModel.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ContentModel.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    ContentModel.aggregate([
      { $match: { userId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    ContentModel.aggregate([
      { $match: { userId } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalContents,
      byType,
      byStatus,
      byPriority,
      topTags,
    },
  });
});

export const fetchURLMetadata = asyncHandler(async (req: Request, res: Response) => {
  const { url } = req.query;

  if (!url || typeof url !== 'string') {
    throw new AppError('URL is required', 400);
  }

  const metadata = await metadataService.fetchMetadata(url);

  res.json({
    success: true,
    data: metadata,
  });
});


/**
 * Advanced search with filters
 */
export const searchContents = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const {
    q,           // Search query
    type,        // Content type filter
    tags,        // Tag filter (comma-separated)
    priority,    // Priority filter
    status,      // Status filter
    platform,    // Platform filter
    dateFrom,    // Date range start
    dateTo,      // Date range end
    sortBy,      // Sort field (relevance, date, title)
    order,       // Sort order (asc, desc)
    page = 1,    // Pagination
    limit = 20,  // Items per page
  } = req.query;

  // Build query
  let query: any = { userId };

  // Text search
  if (q && typeof q === 'string' && q.trim()) {
    query.$text = { $search: q };
  }

  // Type filter
  if (type) {
    query.type = type;
  }

  // Tags filter (match any of the tags)
  if (tags && typeof tags === 'string') {
    const tagArray = tags.split(',').map(t => t.trim());
    query.tags = { $in: tagArray };
  }

  // Priority filter
  if (priority) {
    query.priority = priority;
  }

  // Status filter
  if (status) {
    query.status = status;
  }

  // Platform filter
  if (platform) {
    query.platform = platform;
  }

  // Date range filter
  if (dateFrom || dateTo) {
    query.createdAt = {};
    if (dateFrom) {
      query.createdAt.$gte = new Date(dateFrom as string);
    }
    if (dateTo) {
      query.createdAt.$lte = new Date(dateTo as string);
    }
  }

  // Sort configuration
  let sort: any = {};
  
  if (q && query.$text) {
    // If text search, default to relevance score
    sort.score = { $meta: 'textScore' };
  }
  
  if (sortBy) {
    switch (sortBy) {
      case 'date':
        sort.createdAt = order === 'asc' ? 1 : -1;
        break;
      case 'title':
        sort.title = order === 'asc' ? 1 : -1;
        break;
      case 'relevance':
        if (query.$text) {
          sort = { score: { $meta: 'textScore' } };
        } else {
          sort.createdAt = -1; // Fallback to date
        }
        break;
      default:
        sort.createdAt = -1;
    }
  } else {
    sort.createdAt = -1; // Default: newest first
  }

  // Pagination
  const pageNum = parseInt(page as string) || 1;
  const limitNum = parseInt(limit as string) || 20;
  const skip = (pageNum - 1) * limitNum;

  // Execute query with projection for text score
  let projection: any = {};
  if (query.$text) {
    projection.score = { $meta: 'textScore' };
  }

  const [contents, totalCount] = await Promise.all([
    ContentModel
      .find(query, projection)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .populate('userId', 'username'),
    ContentModel.countDocuments(query),
  ]);

  // Calculate pagination metadata
  const totalPages = Math.ceil(totalCount / limitNum);
  const hasNextPage = pageNum < totalPages;
  const hasPrevPage = pageNum > 1;

  res.json({
    success: true,
    data: {
      contents,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: totalCount,
        itemsPerPage: limitNum,
        hasNextPage,
        hasPrevPage,
      },
      filters: {
        query: q || null,
        type: type || null,
        tags: tags ? (tags as string).split(',') : null,
        priority: priority || null,
        status: status || null,
        platform: platform || null,
        dateRange: {
          from: dateFrom || null,
          to: dateTo || null,
        },
      },
      sort: {
        field: sortBy || 'date',
        order: order || 'desc',
      },
    },
  });
});

/**
 * Get search suggestions (autocomplete)
 */
export const getSearchSuggestions = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { q } = req.query;

  if (!q || typeof q !== 'string' || q.trim().length < 2) {
    res.json({
      success: true,
      data: {
        suggestions: [],
      },
    });
    return;
  }

  // Get matching titles (autocomplete)
  const titleSuggestions = await ContentModel
    .find({
      userId,
      title: { $regex: q, $options: 'i' },
    })
    .select('title')
    .limit(5);

  // Get matching tags
  const tagMatches = await ContentModel.aggregate([
    { $match: { userId } },
    { $unwind: '$tags' },
    { $match: { tags: { $regex: q, $options: 'i' } } },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  res.json({
    success: true,
    data: {
      suggestions: {
        titles: titleSuggestions.map(c => c.title),
        tags: tagMatches.map(t => t._id),
      },
    },
  });
});

/**
 * Get popular tags
 */
export const getPopularTags = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { limit = 20 } = req.query;

  const popularTags = await ContentModel.aggregate([
    { $match: { userId } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: parseInt(limit as string) },
  ]);

  res.json({
    success: true,
    data: {
      tags: popularTags.map(t => ({
        tag: t._id,
        count: t.count,
      })),
    },
  });
});
