import Redis from 'ioredis'
import 'dotenv/config'

const redisOptions = {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    enableOfflineQueue: true,
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => {
        if (times > 5) {
            return null // Stop retrying after 5 attempts
        }
        return Math.min(times * 1000, 3000)
    }
}

const redis = new Redis(redisOptions)

redis.on('connect', () => {
    console.log('Redis connected successfully')
})

redis.on('ready', () => {
    console.log('Redis client is ready')
})

redis.on('error', (err) => {
    console.warn(`[Redis Warning] ${err.message}`)
})

// Safe helper functions for caching
export const getCache = async (key) => {
    try {
        const data = await redis.get(key)
        return data ? JSON.parse(data) : null
    } catch (err) {
        console.warn(`[Redis getCache Error] ${err.message}`)
        return null
    }
}

export const setCache = async (key, value, ttlSeconds = 300) => {
    try {
        await redis.setex(key, ttlSeconds, JSON.stringify(value))
        return true
    } catch (err) {
        console.warn(`[Redis setCache Error] ${err.message}`)
        return false
    }
}

export const delCache = async (key) => {
    try {
        await redis.del(key)
        return true
    } catch (err) {
        console.warn(`[Redis delCache Error] ${err.message}`)
        return false
    }
}

export default redis
