import express from 'express';
import { protect } from '../middlewares/auth.js';
import { imageMessageController, textMessageController } from '../controllers/messageController.js';
import { validate } from '../middlewares/validate.js';
import { aiGenerationLimiter } from '../middlewares/rateLimiters.js';
import { imageMessageSchema, textMessageSchema } from '../validations/apiValidation.js';
const messageRouter=express.Router()
messageRouter.post('/text',protect,aiGenerationLimiter,validate(textMessageSchema),textMessageController)
messageRouter.post('/image',protect,aiGenerationLimiter,validate(imageMessageSchema),imageMessageController)
export default messageRouter
