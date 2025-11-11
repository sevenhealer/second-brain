import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

// Auth schemas - UPDATED
export const signupSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters'),
  email: z
    .string()
    .email('Please enter a valid email address'), // ADDED
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be less than 100 characters'),
});

export const signinSchema = z.object({
  username: z.string().optional(), // CHANGED to optional
  email: z.string().email().optional(), // CHANGED to optional
  password: z.string().min(1, 'Password is required'),
}).refine(
  (data) => data.username || data.email,
  {
    message: 'Either username or email is required',
    path: ['username'],
  }
);


// Content schemas - NO CHANGES NEEDED
export const contentSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  link: z.string().url('Invalid URL format'),
  type: z.enum([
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
  ]),
  tags: z
    .array(
      z
        .string()
        .min(2, 'Tag must be at least 2 characters')
        .max(30, 'Tag must be less than 30 characters')
        .regex(/^[a-z0-9-]+$/, 'Tags must be lowercase with hyphens only')
    )
    .max(10, 'Maximum 10 tags allowed')
    .optional()
    .default([]),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['to-read', 'reading', 'completed']).optional(),
  platform: z
    .enum(['youtube', 'twitter', 'reddit', 'github', 'medium', 'other'])
    .optional(),
  readingTime: z
    .number()
    .min(1, 'Reading time must be at least 1 minute')
    .max(1000, 'Reading time must be less than 1000 minutes')
    .optional(),
});

export const updateContentSchema = z.object({
  contentId: z.string().min(1, 'Content ID is required'),
  title: z.string().min(1).max(200).optional(),
  link: z.string().url().optional(),
  type: z.enum([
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
  ]).optional(),
  tags: z
    .array(z.string().min(2).max(30).regex(/^[a-z0-9-]+$/))
    .max(10)
    .optional(),
  description: z.string().max(500).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['to-read', 'reading', 'completed']).optional(),
  platform: z
    .enum(['youtube', 'twitter', 'reddit', 'github', 'medium', 'other'])
    .optional(),
  readingTime: z.number().min(1).max(1000).optional(),
});

// export const deleteContentSchema = z.object({
//   contentId: z.string().min(1, 'Content ID is required'),
// });

export const shareBrainSchema = z.object({
  share: z.boolean(),
});

// Validation middleware - NO CHANGES
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
};
