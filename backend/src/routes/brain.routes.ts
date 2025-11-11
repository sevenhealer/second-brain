import { Router } from 'express';
import { shareBrain, getSharedBrain } from '../controllers/brain.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate, shareBrainSchema } from '../middleware/validation.js';

export const brainRouter = Router();

brainRouter.post('/share', authenticate, validate(shareBrainSchema), shareBrain);
brainRouter.get('/:shareLink', getSharedBrain);
