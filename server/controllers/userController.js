//api to register user
import User from '../models/User.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Chat from '../models/Chat.js'
import { logError } from '../utils/logger.js'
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

        const user=req.user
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
        const publishedImagesMessages=await Chat.aggregate([
            {$unwind:"$messages"},
            {$match:{"messages.isPublished":true,"messages.isImage":true}},
            {$project:{_id:0,imageUrl:"$messages.content",userName:"$userName"}},
        ])
        res.json({success:true,images:publishedImagesMessages.reverse()})
    }
    catch(error)
    {
        logError("database", error, { controller: "getPublishedImages" })
        next(error)
    }
}
