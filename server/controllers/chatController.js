//api controller for chat
import Chat from "../models/Chat.js"
import { logError } from "../utils/logger.js"
export const createChat=async(req,res,next)=>
{
    try{
        const userId=req.user._id
    const chatData={
        userId,messages:[],name:"New Chat",
        userName:req.user.name
    }
    await Chat.create(chatData)
    res.json({success:true,message:"Chat created successfully"})
    }
    catch(error)
    {
        logError("database", error, { controller: "createChat" })
        next(error)
    }
}

//api controller to get all chats of user 
export const getChats=async(req,res,next)=>
{
    try{
        const userId=req.user._id
        const chats=await Chat.find({userId}).sort({updatedAt:-1})
    res.json({success:true,chats})
    }
    catch(error)
    {
        logError("database", error, { controller: "getChats" })
        next(error)
    }
}

//api controller to delete chat
export const deleteChat=async(req,res,next)=>
{
    try{
        const userId=req.user._id
        const {chatId}=req.body
        await Chat.deleteOne({_id:chatId,userId})
    res.json({success:true,message:"Chat deleted successfully"})
    }   
    catch(error)
    {
        logError("database", error, { controller: "deleteChat" })
        next(error)
    }
}
