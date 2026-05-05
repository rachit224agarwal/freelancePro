import jwt from 'jsonwebtoken';

export const generateAccessToken = (userId, tenantId, role) => {
  return jwt.sign(
    { userId, tenantId, role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};

export const generateRefreshToken = (userId, tenantId) => {
  return jwt.sign(
    { userId, tenantId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
};