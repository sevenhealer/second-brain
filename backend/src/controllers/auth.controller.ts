import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  const user = await UserModel.create({ username, email, password });

  res.status(201).json({
    success: true,
    message: 'User signed up successfully',
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
    },
  });
});

export const signin = asyncHandler(async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  const user = await UserModel.findOne({
    $or: [
      { username: username },
      { email: email }
    ]
  });

  if (!user || !(await user.comparePassword(password))) {
    res.status(403).json({
      success: false,
      message: 'Invalid credentials',
    });
    return;
  }

  // ✅ FIX: Cast expiresIn to proper type
  const token = jwt.sign(
    { _id: user._id.toString() },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as string } // Cast to string
  );

  res.json({
    success: true,
    message: 'Signed in successfully',
    data: {
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    },
  });
});
