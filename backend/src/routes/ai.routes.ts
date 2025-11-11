import { Router } from 'express';
import {
  generateSummary,
  extractTags,
  semanticSearch,
  askAI,
  generateEmbeddings,
  batchGenerateEmbeddings,
  getContentSuggestions,
} from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/auth.js';

export const aiRouter = Router();

aiRouter.use(authenticate);

aiRouter.post('/summary', generateSummary);
aiRouter.post('/extract-tags', extractTags);
aiRouter.post('/search', semanticSearch);
aiRouter.post('/ask', askAI);
aiRouter.post('/embeddings', generateEmbeddings);
aiRouter.post('/embeddings/batch', batchGenerateEmbeddings);
aiRouter.get('/suggestions', getContentSuggestions);
