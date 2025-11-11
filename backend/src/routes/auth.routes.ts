import { Router } from 'express';
import { signup, signin } from '../controllers/auth.controller.js';
import { validate, signupSchema, signinSchema } from '../middleware/validation.js';

export const authRouter = Router();

authRouter.post('/signup', validate(signupSchema), signup);
authRouter.post('/signin', validate(signinSchema), signin);
