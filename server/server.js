import express from 'express'
import 'dotenv/config'
import connectDB from './configs/db.js'
import userRouter from './routes/userRoutes.js'
import chatRouter from './routes/chatRoutes.js'
import messageRouter from './routes/messageRoutes.js'
import creditRouter from './routes/creditRoutes.js'
import {stripeWebhooks} from './controllers/webhooks.js'
import { errorHandler, notFound } from './middlewares/errorHandler.js'

const app=express()
await connectDB()

// Manual CORS — must be FIRST before every other middleware and route
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://quick-gpt-smoky.vercel.app',
    ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(o => o.trim()) : [])
]
app.use((req, res, next) => {
    const origin = req.headers.origin
    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin)
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    // Immediately respond to preflight requests
    if (req.method === 'OPTIONS') {
        return res.status(200).end()
    }
    next()
})

//stripe webhooks (raw body needed for stripe signature verification)
app.post('/api/stripe',express.raw({type: 'application/json'}),stripeWebhooks)
app.use(express.json())

//routes
app.get('/',(req,res)=>{
    res.send("server is live")
})
app.use('/api/user',userRouter) 
app.use('/api/chat',chatRouter)
app.use('/api/message',messageRouter)
app.use('/api/credit',creditRouter)
app.use(notFound)
app.use(errorHandler)
const PORT = process.env.PORT || 3000
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`server is running on ${PORT}`)
    })
}

export default app
