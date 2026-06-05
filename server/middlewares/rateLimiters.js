import rateLimit from "express-rate-limit";

const rateLimitResponse = (message) => ({
  success: false,
  message,
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse("Too many login attempts. Please try again later."),
});

export const aiGenerationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse("Too many AI generation requests. Please slow down."),
});

export const creditPurchaseLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse("Too many credit purchase attempts. Please try again later."),
});
