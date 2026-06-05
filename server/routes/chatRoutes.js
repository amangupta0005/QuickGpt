import express from 'express'
import { createChat, deleteChat, getChats } from '../controllers/chatController.js'
import { protect } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { deleteChatSchema } from '../validations/apiValidation.js'
const chatRouter=express.Router()
chatRouter.get('/create',protect,createChat)
chatRouter.get('/get',protect,getChats)
chatRouter.post('/delete',protect,validate(deleteChatSchema),deleteChat)
export default chatRouter
