import Redis from 'ioredis'
import 'dotenv/config'

const commonOptions = {
    enableOfflineQueue: true,
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => {
        if (times > 5) {
            return null // Stop retrying after 5 attempts
        }
        return Math.min(times * 1000, 3000)
    }
}

let redis = null

if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL, {
        ...commonOptions,
        ...(process.env.REDIS_URL.startsWith('rediss://') ? { tls: {} } : {})
    })
} else if (process.env.REDIS_HOST || !process.env.VERCEL) {
    const redisOptions = {
        ...commonOptions,
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        ...(process.env.REDIS_TLS === 'true' ? { tls: {} } : {})
    }
    redis = new Redis(redisOptions)
} else {
    console.warn('[Redis Warning] Running on Vercel without REDIS_URL or REDIS_HOST; Redis caching/blacklist disabled.')
}

if (redis) {
    redis.on('connect', () => {
        console.log('Redis connected successfully')
    })

    redis.on('ready', () => {
        console.log('Redis client is ready')
    })

    redis.on('error', (err) => {
        console.warn(`[Redis Warning] ${err.message}`)
    })
}

// Safe helper functions for caching
export const getCache = async (key) => {
    if (!redis) return null
    try {
        const data = await redis.get(key)
        return data ? JSON.parse(data) : null
    } catch (err) {
        console.warn(`[Redis getCache Error] ${err.message}`)
        return null
    }
}

export const setCache = async (key, value, ttlSeconds = 300) => {
    if (!redis) return false
    try {
        await redis.setex(key, ttlSeconds, JSON.stringify(value))
        return true
    } catch (err) {
        console.warn(`[Redis setCache Error] ${err.message}`)
        return false
    }
}

export const delCache = async (key) => {
    if (!redis) return false
    try {
        await redis.del(key)
        return true
    } catch (err) {
        console.warn(`[Redis delCache Error] ${err.message}`)
        return false
    }
}

export default redis
