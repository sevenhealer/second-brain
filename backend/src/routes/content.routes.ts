import { Router } from 'express';
import {
  createContent,
  getContents,
  getContentById,
  updateContent,
  deleteContent,
  getAllTags,
  getContentsByTag,
  getTagSuggestions,
  getStatistics,
  fetchURLMetadata,
  searchContents,
  getSearchSuggestions,
  getPopularTags,
} from '../controllers/content.controller.js';
import { authenticate } from '../middleware/auth.js';
import {
  validate,
  contentSchema,
  updateContentSchema,
  // deleteContentSchema,
} from '../middleware/validation.js';


export const contentRouter = Router();

contentRouter.use(authenticate);

// Content CRUD
contentRouter.post('/', validate(contentSchema), createContent);
contentRouter.get('/', getContents);
contentRouter.get('/metadata', fetchURLMetadata);
contentRouter.get('/:contentId', getContentById);
contentRouter.get('/search', searchContents);
contentRouter.get('/search/suggestions', getSearchSuggestions);
contentRouter.get('/tags/popular', getPopularTags);
contentRouter.put('/', validate(updateContentSchema), updateContent);
contentRouter.delete('/:contentId', deleteContent);

// Tag management
contentRouter.get('/tags/all', getAllTags);
contentRouter.get('/tags/:tag', getContentsByTag);
contentRouter.get('/tags/suggestions/auto', getTagSuggestions);

// Statistics
contentRouter.get('/stats/overview', getStatistics);