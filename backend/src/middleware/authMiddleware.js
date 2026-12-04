import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { LoginSession } from '../models/LoginSession.js';

const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim();
};

export const signAuthToken = (user, sessionId) =>
  jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      sessionId,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

/**
 * Verifies JWT signature & expiration, ensures active MongoDB LoginSession,
 * loads the User from MongoDB, and updates real-time lastActiveAt & durationSeconds.
 */
export const authenticate = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please sign in.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch {
      return res.status(401).json({
        success: false,
        error: 'Session token is invalid or expired. Please sign in again.',
      });
    }

    const sessionId = decoded.sessionId || String(req.headers['x-session-id'] || '').trim();
    if (!sessionId) {
      return res.status(401).json({
        success: false,
        error: 'Invalid authentication session.',
      });
    }

    const session = await LoginSession.findOne({
      sessionId,
      userId: decoded.userId,
      isActive: true,
      status: 'active',
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Session has been logged out or expired. Please sign in again.',
      });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User account no longer exists.',
      });
    }

    const now = new Date();
    const durationSeconds = Math.max(
      0,
      Math.round((now.getTime() - new Date(session.loginAt).getTime()) / 1000)
    );

    await Promise.all([
      User.updateOne({ _id: user._id }, { $set: { lastActiveAt: now } }),
      LoginSession.updateOne(
        { _id: session._id },
        { $set: { lastActiveAt: now, durationSeconds } }
      ),
    ]);

    user.lastActiveAt = now;
    req.user = user;
    req.sessionId = sessionId;
    req.sessionDoc = session;
    return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: env.nodeEnv === 'development' ? error.message : 'Authentication check failed.',
    });
  }
};
