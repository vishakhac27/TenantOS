import { rateLimit } from 'express-rate-limit';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const tooMany = (req, res) =>
  res.status(429).json({
    success: false,
    error: { code: 'TOO_MANY_ATTEMPTS', message: 'Too many attempts, please try again later' },
  });

const base = { standardHeaders: 'draft-7', legacyHeaders: false, handler: tooMany };

// Company login: per IP address (stops one machine from trying many accounts)
export const loginIpLimiter = rateLimit({ ...base, windowMs: WINDOW_MS, limit: 30 });

// Company login: per account (stops guessing the password of one account)
export const loginAccountLimiter = rateLimit({
  ...base,
  windowMs: WINDOW_MS,
  limit: 10,
  skipSuccessfulRequests: true, // a correct login does not count
  keyGenerator: (req) => `${req.tenant._id}:${String(req.body?.email ?? '').trim().toLowerCase()}`,
});

// Public endpoint that reveals which subdomains exist: 30 checks per minute per IP address
export const subdomainCheckLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 30 });

// Someone with a stolen access token could guess the password here: 5 wrong attempts per 15 minutes per user
export const changePasswordLimiter = rateLimit({
  ...base,
  windowMs: WINDOW_MS,
  limit: 5,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${req.tenant._id}:${req.user._id}`,
});

// Platform login: per IP address and per account
export const platformLoginIpLimiter = rateLimit({ ...base, windowMs: WINDOW_MS, limit: 20 });

export const platformLoginAccountLimiter = rateLimit({
  ...base,
  windowMs: WINDOW_MS,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `platform:${String(req.body?.email ?? '').trim().toLowerCase()}`,
});