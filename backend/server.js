import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { initializeDatabase } from './config/database.js';
import logger from './utils/logger.js';
import { errorHandler, notFound } from './utils/errorHandler.js';
import { apiLimiter, authLimiter } from './middleware/rateLimiter.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import workflowRoutes from './routes/workflowRoutes.js';

// ES Module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env') });

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply rate limiting
app.use('/api/', apiLimiter);
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);

// Request logging middleware
app.use((req, res, next) => {
  logger.http(`${req.method} ${req.url}`);
  next();
});

// Health check route
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// API routes
const API_VERSION = process.env.API_VERSION || 'v1';
app.use(`/api/${API_VERSION}/auth`, authRoutes);
app.use(`/api/${API_VERSION}/workflows`, workflowRoutes);

// API documentation route
app.get(`/api/${API_VERSION}`, (req, res) => {
  res.json({
    success: true,
    message: 'Workflow SaaS API',
    version: API_VERSION,
    documentation: '/api/docs',
    endpoints: {
      auth: {
        register: `POST /api/${API_VERSION}/auth/register`,
        login: `POST /api/${API_VERSION}/auth/login`,
        me: `GET /api/${API_VERSION}/auth/me`,
        profile: `PUT /api/${API_VERSION}/auth/profile`,
        password: `PUT /api/${API_VERSION}/auth/password`,
        refresh: `POST /api/${API_VERSION}/auth/refresh`,
        logout: `POST /api/${API_VERSION}/auth/logout`,
        apiKey: `POST /api/${API_VERSION}/auth/api-key`
      },
      workflows: {
        list: `GET /api/${API_VERSION}/workflows`,
        create: `POST /api/${API_VERSION}/workflows`,
        get: `GET /api/${API_VERSION}/workflows/:id`,
        update: `PUT /api/${API_VERSION}/workflows/:id`,
        delete: `DELETE /api/${API_VERSION}/workflows/:id`,
        activate: `POST /api/${API_VERSION}/workflows/:id/activate`,
        deactivate: `POST /api/${API_VERSION}/workflows/:id/deactivate`,
        execute: `POST /api/${API_VERSION}/workflows/:id/execute`,
        executions: `GET /api/${API_VERSION}/workflows/:id/executions`,
        statistics: `GET /api/${API_VERSION}/workflows/:id/statistics`
      }
    }
  });
});

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to database
    await initializeDatabase();
    logger.info('Database connected successfully');

    // Start Express server
    app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      logger.info(`API available at http://localhost:${PORT}/api/${API_VERSION}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

startServer();

export default app;
