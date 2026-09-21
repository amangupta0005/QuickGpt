//api to register user
import User from '../models/User.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Chat from '../models/Chat.js'
import { logError } from '../utils/logger.js'
import { OAuth2Client } from 'google-auth-library'
import { getCache, setCache, delCache } from '../configs/redis.js'


//genrate jwt token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    })
}
export const registerUser = async (req, res, next) => {
    const { name, email, password } = req.body
    try {
        //check if user already exists
        const userExists = await User.findOne({ email })
        if (userExists) {
            return res.status(400).json({ success: false, message: "User already exists" })
        }
        const user = await User.create({
            name,
            email,
            password
        })
        const token = generateToken(user._id)
        res.json({ success: true, token })
    }
    catch (error) {
        logError("database", error, { controller: "registerUser" })
        next(error)
    }
}

//api to login user
export const loginUser=async(req,res,next)=>
{
    const{email,password}=req.body
    try
    {
          const user=await User.findOne({email})
        if(user){
            // If user signed up with Google, redirect them to use Google Sign-In
            if(user.authProvider === 'google'){
                return res.json({success:false,message:"This account uses Google Sign-In. Please use the 'Continue with Google' button."})
            }
            const isMatch=await bcrypt.compare(password,user.password)
            if(isMatch)
            {
                const token=generateToken(user._id)
                return res.json({success:true,token})
            }
        }
        return res.json({success:false,message:"Invalid email or password"})
    }
    catch (error) {
        logError("authentication", error, { controller: "loginUser" })
        next(error)
    }
}
//api to get user details
export const getUser=async(req,res,next)=>{
    try{
        const userId = req.user._id.toString()
        const cachedUser = await getCache(`user:${userId}`)
        if(cachedUser){
            return res.json({success:true,user:cachedUser})
        }

        const user=req.user
        await setCache(`user:${userId}`, user, 300) // cache for 5 mins
        return res.json({success:true,user})
    }
    catch(error)
    {
        logError("database", error, { controller: "getUser" })
        next(error)
    }
}
// api to get published images
export const getPublishedImages=async(req,res,next)=>{
    try{
        const cacheKey = "community:published-images"
        const cachedImages = await getCache(cacheKey)
        if(cachedImages){
            return res.json({success:true,images:cachedImages})
        }

        const publishedImagesMessages=await Chat.aggregate([
            {$unwind:"$messages"},
            {$match:{"messages.isPublished":true,"messages.isImage":true}},
            {$project:{_id:0,imageUrl:"$messages.content",userName:"$userName"}},
        ])
        const images = publishedImagesMessages.reverse()
        await setCache(cacheKey, images, 300) // cache for 5 mins
        res.json({success:true,images})
    }
    catch(error)
    {
        logError("database", error, { controller: "getPublishedImages" })
        next(error)
    }
}

// api to handle google oauth login/signup
export const googleAuth=async(req,res,next)=>{
    try{
        const { credential } = req.body

        if(!credential){
            return res.status(400).json({ success: false, message: 'No credential provided' })
        }

        // Create client here so GOOGLE_CLIENT_ID is always read after env is loaded
        const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

        // 1. Verify the Google ID token with Google's servers
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        })
        const { sub: googleId, email, name, picture } = ticket.getPayload()

        // 2. Check if user already exists (by googleId or email)
        let user = await User.findOne({ $or: [{ googleId }, { email }] })

        if(user){
            // If user exists via email but registered locally, link their Google account
            if(!user.googleId){
                user.googleId = googleId
                user.authProvider = 'google'
                user.avatar = picture
                await user.save()
            }
        } else {
            // 3. Create a brand new user (no password needed)
            user = await User.create({
                name,
                email,
                googleId,
                avatar: picture,
                authProvider: 'google',
                credits: 20,
            })
        }

        // 4. Issue our own app JWT — same as normal login flow
        const token = generateToken(user._id)
        res.json({ success: true, token })
    }
    catch(error){
        console.error('Google auth error:', error.message)
        logError("authentication", error, { controller: "googleAuth" })
        next(error)
    }
}

// api to logout user and blacklist JWT in Redis
export const logoutUser = async (req, res, next) => {
    try {
        let token = req.headers.authorization
        if (token && token.startsWith("Bearer ")) {
            token = token.split(" ")[1]
        }

        if (token) {
            // Blacklist token in Redis for 30 days (matching JWT expiration)
            await setCache(`blacklist:${token}`, true, 30 * 24 * 60 * 60)
        }

        if (req.user?._id) {
            await delCache(`user:${req.user._id.toString()}`)
        }

        res.json({ success: true, message: "Logged out successfully" })
    } catch (error) {
        logError("authentication", error, { controller: "logoutUser" })
        next(error)
    }
}

