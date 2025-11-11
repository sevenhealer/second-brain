import { Request, Response } from 'express';
import { nanoid } from 'nanoid';
import { LinkModel } from '../models/Link.js';
import { ContentModel } from '../models/Content.js';
import { UserModel } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';

// Share or unshare brain
export const shareBrain = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { share } = req.body;

  if (share) {
    // Check if link already exists
    const existingLink = await LinkModel.findOne({ userId });

    if (existingLink) {
      res.json({
        success: true,
        message: 'Share link retrieved',
        data: {
          hash: existingLink.hash,
          shareUrl: `/api/v1/brain/${existingLink.hash}`,
        },
      });
      return;
    }

    // Create new shareable link
    const hash = nanoid(10);
    const link = await LinkModel.create({ hash, userId });

    res.status(201).json({
      success: true,
      message: 'Brain shared successfully',
      data: {
        hash: link.hash,
        shareUrl: `/api/v1/brain/${link.hash}`,
      },
    });
  } else {
    // Delete share link
    const result = await LinkModel.deleteOne({ userId });

    if (result.deletedCount === 0) {
      throw new AppError('No share link found', 404);
    }

    res.json({
      success: true,
      message: 'Share link removed',
    });
  }
});

// Get shared brain (public)
export const getSharedBrain = asyncHandler(async (req: Request, res: Response) => {
  const { shareLink } = req.params;

  const link = await LinkModel.findOne({ hash: shareLink }).populate('userId', 'username');

  if (!link) {
    throw new AppError('Invalid or expired share link', 404);
  }

  // Check if link has expired
  if (link.expiresAt && link.expiresAt < new Date()) {
    throw new AppError('Share link has expired', 410);
  }

  const contents = await ContentModel.find({ userId: link.userId })
    .sort({ createdAt: -1 })
    .select('-userId');

  const user = await UserModel.findById(link.userId).select('username');

  res.json({
    success: true,
    data: {
      username: user?.username,
      contents,
      sharedAt: link.createdAt,
    },
  });
});
