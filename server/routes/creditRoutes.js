import express from 'express'
import { getPlans, purchasePlan } from '../controllers/creditController.js'
import { protect } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { creditPurchaseLimiter } from '../middlewares/rateLimiters.js'
import { purchasePlanSchema } from '../validations/apiValidation.js'
const creditRouter=express.Router()
creditRouter.get('/plan',getPlans)
creditRouter.post('/purchase',protect,creditPurchaseLimiter,validate(purchasePlanSchema),purchasePlan)
export default creditRouter
