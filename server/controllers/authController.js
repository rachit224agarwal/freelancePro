import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Tenant from '../models/Tenant.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';

// REGISTER
export const register = catchAsync(async (req, res, next) => {
  const { email, password, fullName, businessName } = req.body;

  if (!email || !password || !businessName) {
    return next(new AppError('Email, password and business name are required', 400));
  }

  if (password.length < 8) {
    return next(new AppError('Password must be at least 8 characters', 400));
  }

  // Check if email already exists globally
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('Email already registered. Please login.', 400));
  }

  // Create tenant
  const tenant = await Tenant.create({ name: businessName });

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create user
  const user = await User.create({
    email,
    passwordHash,
    fullName,
    tenantId: tenant.tenantId,
    role: 'owner',
  });

  // Generate tokens
  const accessToken = generateAccessToken(user._id, tenant.tenantId, user.role);
  const refreshToken = generateRefreshToken(user._id, tenant.tenantId);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      tenantId: tenant.tenantId,
      businessName: tenant.name,
    },
  });
});

// LOGIN
export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Email and password are required', 400));
  }

  // Find user
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return next(new AppError('Invalid email or password', 401));
  }

  // Check password
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return next(new AppError('Invalid email or password', 401));
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate tokens
  const accessToken = generateAccessToken(user._id, user.tenantId, user.role);
  const refreshToken = generateRefreshToken(user._id, user.tenantId);

  res.json({
    success: true,
    message: 'Login successful',
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      tenantId: user.tenantId,
    },
  });
});

// REFRESH TOKEN
export const refreshToken = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token required', 400));
  }

  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.userId);

  if (!user) {
    return next(new AppError('User not found', 401));
  }

  const newAccessToken = generateAccessToken(user._id, user.tenantId, user.role);
  const newRefreshToken = generateRefreshToken(user._id, user.tenantId);

  res.json({
    success: true,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });
});

// GET ME (protected)
export const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  if (!user) return next(new AppError('User not found', 404));

  res.json({ success: true, user });
});