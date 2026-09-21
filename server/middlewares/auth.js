// import jwt, { decode } from 'jsonwebtoken'
// import User from '../models/User.js'
// export const protect=async(req,res,next)=>  
// {
//     let token=req.headers.authorization
//     try{
//         const decoded=jwt.verify(token,process.env.JWT_SECRET)
//         const userId=decoded.id
//         const user=await User.findById(userId)
//         if(!user)
//         {
//             return res.status(401).json({success:false,message:"Not authorized,user not found"})
//         }
//         req.user=user
//         next()
//     }
//     catch(error)
//     {
//         res.status(401).json({success:false,message:"Not authorized,token failed"})
//     }
// }
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { logError } from "../utils/logger.js";
import { getCache } from "../configs/redis.js";

export const protect = async (req, res, next) => {
  let token = req.headers.authorization;

  try {
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token"
      });
    }

    // Remove "Bearer " from token if present
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    // Check if token has been revoked in Redis (e.g. user logged out)
    const isBlacklisted = await getCache(`blacklist:${token}`);
    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: "Token has been revoked. Please log in again."
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, user not found"
      });
    }

    req.user = user;

    next();
  } catch (error) {
    logError("authentication", error, {
      hasAuthorizationHeader: Boolean(req.headers.authorization),
    });
    res.status(401).json({
      success: false,
      message: "Not authorized, token failed"
    });
  }
};
