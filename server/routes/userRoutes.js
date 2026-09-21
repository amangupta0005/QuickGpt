import express from 'express'
import { loginUser, registerUser,getUser,getPublishedImages,googleAuth,logoutUser } from '../controllers/userController.js'
import { protect } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { loginLimiter } from '../middlewares/rateLimiters.js'
import { loginSchema, registerSchema } from '../validations/apiValidation.js'

const userRouter = express.Router()
userRouter.post('/register', validate(registerSchema), registerUser)  
userRouter.post('/login', loginLimiter, validate(loginSchema), loginUser)
userRouter.post('/google', googleAuth)
userRouter.post('/logout', protect, logoutUser)
userRouter.get('/data', protect,getUser)
userRouter.get('/published-images', getPublishedImages)

export default userRouter
