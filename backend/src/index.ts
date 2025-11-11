import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { authRouter } from './routes/auth.routes.js';
import { contentRouter } from './routes/content.routes.js';
import { brainRouter } from './routes/brain.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { aiRouter } from './routes/ai.routes.js';


const app: Application = express();

app.use(helmet());
app.use(
  cors({
    origin: env.NODE_ENV === 'production' ? ['https://second-brain.chatterjeex.com'] : '*',
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

app.use('/api/v1', authRouter);
app.use('/api/v1/content', contentRouter);
app.use('/api/v1/brain', brainRouter);
app.use('/api/v1/ai', aiRouter);

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

app.use(errorHandler);

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log('═══════════════════════════════════════════');
      console.log(`🚀 Server running in ${env.NODE_ENV} mode`);
      console.log(`📍 http://localhost:${env.PORT}`);
      console.log(`🤖 AI powered by Groq (Llama 3.3)`); 
      console.log('═══════════════════════════════════════════');
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
