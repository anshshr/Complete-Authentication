import rateLimit from "express-rate-limit";

export const rateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  limit: 10,
  statusCode: 429,
  legacyHeaders: true,
  validate: true,
});
