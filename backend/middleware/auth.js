import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/errorHandler.js';
import { AuthenticationError, AuthorizationError } from '../utils/errorHandler.js';

// Protect routes - verify JWT token
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    throw new AuthenticationError('Not authorized to access this route');
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      throw new AuthenticationError('User not found');
    }

    if (!req.user.isActive) {
      throw new AuthenticationError('Account has been deactivated');
    }

    if (req.user.isLocked) {
      throw new AuthenticationError('Account is locked due to multiple failed login attempts');
    }

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw new AuthenticationError('Invalid token');
    }
    if (error.name === 'TokenExpiredError') {
      throw new AuthenticationError('Token expired');
    }
    throw error;
  }
});

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AuthorizationError(
        `User role ${req.user.role} is not authorized to access this route`
      );
    }
    next();
  };
};

// Check if user has active subscription
export const checkSubscription = asyncHandler(async (req, res, next) => {
  if (!req.user.hasActiveSubscription()) {
    // Check if trial has expired
    if (req.user.subscription.status === 'trial' && !req.user.isTrialActive) {
      throw new AuthorizationError('Your free trial has expired. Please upgrade to continue.');
    }

    throw new AuthorizationError('Active subscription required to access this resource');
  }

  next();
});

// API Key authentication
export const authenticateApiKey = asyncHandler(async (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    throw new AuthenticationError('API key is required');
  }

  const user = await User.findOne({ apiKey, isActive: true });

  if (!user) {
    throw new AuthenticationError('Invalid API key');
  }

  if (!user.hasActiveSubscription()) {
    throw new AuthorizationError('Active subscription required');
  }

  req.user = user;
  next();
});

// Optional authentication - doesn't fail if no token
export const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Silently fail - user will be undefined
    }
  }

  next();
});

export default {
  protect,
  authorize,
  checkSubscription,
  authenticateApiKey,
  optionalAuth
};
