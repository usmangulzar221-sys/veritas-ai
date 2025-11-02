import rateLimit from 'express-rate-limit';
import { RateLimitError } from '../utils/errorHandler.js';

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    throw new RateLimitError();
  }
});

// Strict rate limiter for auth routes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many authentication attempts, please try again later',
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    throw new RateLimitError('Too many authentication attempts, please try again later');
  }
});

// Workflow execution rate limiter
export const executionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 executions per minute
  message: 'Too many workflow executions, please try again later',
  handler: (req, res) => {
    throw new RateLimitError('Too many workflow executions, please try again later');
  }
});

export default {
  apiLimiter,
  authLimiter,
  executionLimiter
};
