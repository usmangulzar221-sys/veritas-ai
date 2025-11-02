import crypto from 'crypto';
import User from '../models/User.js';
import { asyncHandler } from '../utils/errorHandler.js';
import {
  ValidationError,
  AuthenticationError,
  ConflictError,
  NotFoundError
} from '../utils/errorHandler.js';
import logger from '../utils/logger.js';

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }

  // Create user
  const user = await User.create({
    email,
    password,
    firstName,
    lastName
  });

  logger.info(`New user registered: ${user.email}`);

  // Generate tokens
  const token = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();

  // Send response
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        subscription: user.subscription
      },
      token,
      refreshToken
    }
  });
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user with password field
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Check if account is locked
  if (user.isLocked) {
    throw new AuthenticationError(
      'Account is locked due to multiple failed login attempts. Please try again later.'
    );
  }

  // Check if account is active
  if (!user.isActive) {
    throw new AuthenticationError('Account has been deactivated');
  }

  // Check password
  const isPasswordMatch = await user.comparePassword(password);

  if (!isPasswordMatch) {
    await user.incLoginAttempts();
    throw new AuthenticationError('Invalid credentials');
  }

  // Reset login attempts on successful login
  if (user.loginAttempts > 0) {
    await user.resetLoginAttempts();
  }

  // Update last login
  user.lastLogin = Date.now();
  await user.save();

  logger.info(`User logged in: ${user.email}`);

  // Generate tokens
  const token = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        subscription: user.subscription,
        isTrialActive: user.isTrialActive
      },
      token,
      refreshToken
    }
  });
});

// @desc    Get current user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('workflows');

  res.json({
    success: true,
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        subscription: user.subscription,
        isTrialActive: user.isTrialActive,
        workflows: user.workflows,
        preferences: user.preferences,
        createdAt: user.createdAt
      }
    }
  });
});

// @desc    Update user profile
// @route   PUT /api/v1/auth/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, preferences } = req.body;

  const user = await User.findById(req.user._id);

  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (preferences) user.preferences = { ...user.preferences, ...preferences };

  await user.save();

  logger.info(`User profile updated: ${user.email}`);

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user }
  });
});

// @desc    Change password
// @route   PUT /api/v1/auth/password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ValidationError('Please provide current and new password');
  }

  const user = await User.findById(req.user._id).select('+password');

  // Verify current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AuthenticationError('Current password is incorrect');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  logger.info(`Password changed for user: ${user.email}`);

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

// @desc    Refresh access token
// @route   POST /api/v1/auth/refresh
// @access  Public
export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new ValidationError('Refresh token is required');
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      throw new AuthenticationError('Invalid refresh token');
    }

    const newToken = user.generateAuthToken();
    const newRefreshToken = user.generateRefreshToken();

    res.json({
      success: true,
      data: {
        token: newToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }
});

// @desc    Logout user
// @route   POST /api/v1/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  logger.info(`User logged out: ${req.user.email}`);

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @desc    Generate API key
// @route   POST /api/v1/auth/api-key
// @access  Private
export const generateApiKey = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  // Generate unique API key
  const apiKey = `sk_${crypto.randomBytes(32).toString('hex')}`;
  user.apiKey = apiKey;
  await user.save();

  logger.info(`API key generated for user: ${user.email}`);

  res.json({
    success: true,
    message: 'API key generated successfully',
    data: { apiKey }
  });
});

// @desc    Revoke API key
// @route   DELETE /api/v1/auth/api-key
// @access  Private
export const revokeApiKey = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.apiKey = undefined;
  await user.save();

  logger.info(`API key revoked for user: ${user.email}`);

  res.json({
    success: true,
    message: 'API key revoked successfully'
  });
});

export default {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  refreshToken,
  logout,
  generateApiKey,
  revokeApiKey
};
