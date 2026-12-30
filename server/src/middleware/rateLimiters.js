import {rateLimit} from 'express-rate-limit';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const tooMany = (req, res) =>
  res.status(429).json({
    success: false,
    error: { code: 'TOO_MANY_ATTEMPTS', message: 'Too many attempts, please try again later' },
  });

// 1. Per IP address: stops one machine from trying many accounts
export const loginIpLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany,
});

// 2. Per account: stops guessing the password of one account
export const loginAccountLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 10,
  skipSuccessfulRequests: true, // a correct login does not count
  keyGenerator: (req) => `${req.tenant._id}:${String(req.body?.email ?? '').trim().toLowerCase()}`,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany,
});

// Public endpoint that reveals which subdomains exist: 30 checks per minute per IP address
export const subdomainCheckLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany,
});