import Transaction from '../models/Transaction.js'
import User from '../models/User.js';
import Stripe from 'stripe';
import { logError } from '../utils/logger.js';
const plans=[
    {
        _id: "basic",
        name: "Basic",
        price: 10,
        credits: 100,
        features: ['100 text generations', '50 image generations', 'Standard support', 'Access to basic models']
    },
    {
        _id: "pro",
        name: "Pro",
        price: 20,
        credits: 500,
        features: ['500 text generations', '200 image generations', 'Priority support', 'Access to pro models', 'Faster response time']
    },
    {
        _id: "premium",
        name: "Premium",
        price: 30,
        credits: 1000,
        features: ['1000 text generations', '500 image generations', '24/7 VIP support', 'Access to premium models', 'Dedicated account manager']
    }
];
//api controller for getting all plans
export const getPlans=async(req,res,next)=>
{
    try{
        res.json({success:true,plans})
    }
    catch(error)
    {
        logError("api", error, { controller: "getPlans" })
        next(error)
    }
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
//api controller for getting single plan
export const purchasePlan=async(req,res,next)=>
{
    try{
        const {planId}=req.body
        
        // Find or fallback to a dummy user if not authorized
        let user;
        if (req.user) {
            user = req.user;
        } else {
            user = await User.findOne();
            if (!user) {
                return res.json({ success: false, message: "No users found in database to apply purchase." });
            }
        }
        const userId = user._id;

        const plan=plans.find(plan=>plan._id===planId)
        if(!plan)
            return res.json({success:false,message:"Invalid plan id"})

        const {origin}=req.headers;

        // Check if we should run in dummy mode (Stripe key missing or using placeholders)
        const useDummy = !process.env.STRIPE_SECRET_KEY || 
                          process.env.STRIPE_SECRET_KEY.startsWith("your_") || 
                          process.env.STRIPE_SECRET_KEY === "";

        if (useDummy) {
            // Create a completed transaction directly
            const transaction = await Transaction.create({
                userId,
                planId: plan._id,
                amount: plan.price,
                credits: plan.credits,
                isPaid: true
            });
            
            // Credit the user immediately
            await User.findByIdAndUpdate(userId, { $inc: { credits: plan.credits } });
            
            const redirectUrl = origin || "http://localhost:5173";
            return res.json({ success: true, url: `${redirectUrl}` });
        }

        // Otherwise, run the normal Stripe checkout flow
        const transaction=await Transaction.create({
            userId,
            planId:plan._id,
            amount:plan.price,
            credits:plan.credits,
            isPaid:false
        })
        const session = await stripe.checkout.sessions.create({
  line_items: [
    {
      price_data: {
        currency: 'usd',
        unit_amount: plan.price * 100,
        product_data: {
          name: plan.name ,     
      }
    },
    quantity: 1,
}
  ],
  mode: 'payment',
  success_url: `${origin}/loading`,
  cancel_url: `${origin}`,
  metadata:{transactionId:transaction._id.toString(),appId:"quickgpt"},
  expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // 30 minutes from now
});
res.json({success:true,url:session.url})
    }
    catch(error)
    {
        logError("stripe", error, { controller: "purchasePlan" })
        next(error)
    }
}
