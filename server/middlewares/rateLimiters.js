import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import redis from "../configs/redis.js";

const rateLimitResponse = (message) => ({
  success: false,
  message,
});

// Create RedisStore instance when Redis is configured; otherwise fall back to in-memory store
const createRedisStore = (prefix) =>
  redis
    ? new RedisStore({
        sendCommand: (...args) => redis.call(...args),
        prefix: `rl:${prefix}:`,
      })
    : undefined;

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true, // Allow request if Redis is momentarily unavailable
  store: createRedisStore("login"),
  message: rateLimitResponse("Too many login attempts. Please try again later."),
});

export const aiGenerationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRedisStore("ai"),
  message: rateLimitResponse("Too many AI generation requests. Please slow down."),
});

export const creditPurchaseLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRedisStore("credit"),
  message: rateLimitResponse("Too many credit purchase attempts. Please try again later."),
});

