import { Request, Response } from 'express';
import { ContentModel } from '../models/Content.js';
import { groqAI } from '../services/groq.service.js'; // For Q&A, summarization, tags
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Generate content summary
 */
export const generateSummary = asyncHandler(async (req: Request, res: Response) => {
  const { contentId } = req.body;
  const userId = req.userId!;

  const content = await ContentModel.findOne({ _id: contentId, userId });

  if (!content) {
    throw new AppError('Content not found', 404);
  }

  const textToSummarize = content.description 
    ? `${content.title}\n\n${content.description}`
    : content.title;

  const summary = await groqAI.summarizeContent(textToSummarize, 100); // Use Groq

  content.description = summary;
  await content.save();

  res.json({
    success: true,
    message: 'Summary generated successfully',
    data: { summary },
  });
});

/**
 * Extract tags from content
 */
export const extractTags = asyncHandler(async (req: Request, res: Response) => {
  const { contentId } = req.body;
  const userId = req.userId!;

  const content = await ContentModel.findOne({ _id: contentId, userId });

  if (!content) {
    throw new AppError('Content not found', 404);
  }

  const textToAnalyze = content.description 
    ? `${content.title}\n\n${content.description}`
    : content.title;

  const suggestedTags = await groqAI.extractTags(textToAnalyze, 5); // Use Groq

  res.json({
    success: true,
    message: 'Tags extracted successfully',
    data: { suggestedTags },
  });
});

/**
 * Semantic search using embeddings
 */
export const semanticSearch = asyncHandler(async (req: Request, res: Response) => {
  const { query } = req.body;
  const userId = req.userId!;

  if (!query || typeof query !== 'string') {
    throw new AppError('Search query is required', 400);
  }

  const contents = await ContentModel.find({ userId }).select('+embedding');

  const contentsWithEmbeddings = contents
    .filter(c => c.embedding && c.embedding.length > 0)
    .map(c => ({ content: c, embedding: c.embedding! }));

  if (contentsWithEmbeddings.length === 0) {
    res.json({
      success: true,
      message: 'No content with embeddings found',
      data: { results: [] },
    });
    return;
  }

  // Use Hugging Face for semantic search (embeddings)
  const results = await huggingfaceAI.semanticSearch(query, contentsWithEmbeddings, 10);

  res.json({
    success: true,
    message: 'Search completed successfully',
    data: {
      query,
      results: results.map((r: any) => ({ // ✅ Fix type error
        ...r.content.toObject(),
        similarityScore: r.similarity,
      })),
    },
  });
});

/**
 * Ask AI questions
 */
export const askAI = asyncHandler(async (req: Request, res: Response) => {
  const { question } = req.body;
  const userId = req.userId!;

  if (!question || typeof question !== 'string') {
    throw new AppError('Question is required', 400);
  }

  const contents = await ContentModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('title description link tags');

  if (contents.length === 0) {
    res.json({
      success: true,
      message: 'No content found',
      data: {
        answer: "You haven't saved any content yet. Start building your second brain!",
      },
    });
    return;
  }

  const answer = await groqAI.queryContent(question, contents); // Use Groq

  res.json({
    success: true,
    message: 'Answer generated successfully',
    data: { question, answer },
  });
});

/**
 * Generate embedding for content
 */
export const generateEmbeddings = asyncHandler(async (req: Request, res: Response) => {
  const { contentId } = req.body;
  const userId = req.userId!;

  const content = await ContentModel.findOne({ _id: contentId, userId });

  if (!content) {
    throw new AppError('Content not found', 404);
  }

  const textToEmbed = content.description 
    ? `${content.title}\n${content.description}`
    : content.title;

  // Use Hugging Face for embeddings
  const embedding = await huggingfaceAI.generateEmbedding(textToEmbed);

  content.embedding = embedding;
  await content.save();

  res.json({
    success: true,
    message: 'Embedding generated successfully',
    data: { embeddingDimensions: embedding.length },
  });
});

/**
 * Batch generate embeddings
 */
export const batchGenerateEmbeddings = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;

  const contents = await ContentModel.find({ 
    userId,
    $or: [
      { embedding: { $exists: false } },
      { embedding: { $size: 0 } }
    ]
  });

  if (contents.length === 0) {
    res.json({
      success: true,
      message: 'All content already has embeddings',
      data: { processed: 0 },
    });
    return;
  }

  let processed = 0;

  for (const content of contents) {
    try {
      const textToEmbed = content.description 
        ? `${content.title}\n${content.description}`
        : content.title;
      
      // Use Hugging Face for embeddings
      const embedding = await huggingfaceAI.generateEmbedding(textToEmbed);
      content.embedding = embedding;
      await content.save();
      processed++;

      // Delay to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Failed to generate embedding for content ${content._id}:`, error);
    }
  }

  res.json({
    success: true,
    message: 'Batch embedding generation completed',
    data: { total: contents.length, processed },
  });
});

/**
 * Get content suggestions
 */
export const getContentSuggestions = asyncHandler(async (req: Request, res: Response) => {
  const { url, title } = req.query;

  if (!url || !title) {
    throw new AppError('URL and title are required', 400);
  }

  const suggestions = await groqAI.generateContentSuggestions(
    url as string,
    title as string
  );

  res.json({
    success: true,
    message: 'Suggestions generated successfully',
    data: suggestions,
  });
});
