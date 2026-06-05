import axios from "axios"
import Chat from "../models/Chat.js"
import User from "../models/User.js"
import imagekit from "../configs/imageKit.js"
import openai from '../configs/openai.js'
import { logError } from "../utils/logger.js"

//text based ai chat controller
export const textMessageController=async(req,res,next)=>
{
    try{
        const userId=req.user._id
         if(req.user.credits<1)
            return res.json({success:false,message:"you dont have enough credits to use this feature"})
        const {chatId,prompt}=req.body
        const chat=await Chat.findOne({_id:chatId,userId})
        chat.messages.push({role:"user",content:prompt,timeStamp:Date.now(),isImage:false})
        const {choices} = await openai.chat.completions.create({
    model: "gemini-2.5-flash",
    messages: [
        {
            role: "user",
            content: prompt,
        },
    ],
});
    const reply={...choices[0].message,timeStamp:Date.now(),isImage:false}
    res.json({success:true,reply})
    chat.messages.push(reply)
    await chat.save()
    await User.updateOne({_id:userId},{$inc:{credits:-1}})
    }
    catch(error)
    {
        logError("ai", error, { controller: "textMessageController" })
        next(error)
    }   
}

//image generation message controller
export const imageMessageController=async(req,res,next)=>
{
    try{
        const userId= req.user._id
        //check credits
        if(req.user.credits<2)
           return res.json({success:false,message:"you dont have enough credits to use this feature"})
        const {prompt,chatId,isPublished}=req.body
        //find chat
        const chat=await Chat.findOne({userId,_id:chatId})
        // push user messages
        chat.messages.push({role:"user",
            content:prompt,
            timeStamp:Date.now(),
            isImage:false});

            //encode the prompt
            const encodedPrompt=encodeURIComponent(prompt)
            // construct image kit ai generation uri
            const generatedImageUrl= `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`
            console.log("ImageKit URL:", generatedImageUrl);
            
            //trigger generation by fetching from imagekit with polling to wait for preparation
            let aiImageResponse;
            let retries = 6;
            while (retries > 0) {
                aiImageResponse = await axios.get(generatedImageUrl, { responseType: "arraybuffer" });
                const textContent = Buffer.from(aiImageResponse.data).toString('utf-8');
                if (textContent.includes("The asset is currently being prepared")) {
                    console.log(`Image is being prepared by ImageKit, retrying... (${retries} attempts left)`);
                    await new Promise(resolve => setTimeout(resolve, 2500)); // wait 2.5 seconds
                    retries--;
                } else {
                    break;
                }
            }
            if (retries === 0) {
                throw new Error("Image generation timed out. This usually happens if ImageKit is currently slow, or if your monthly free tier AI generation limit has been reached. Please check your ImageKit dashboard.");
            }

            //convert to base 64
            const base64Image= `data:image/png;base64,${Buffer.from(aiImageResponse.data).toString('base64')}`;
            //upload to image kit media library 
            const uploadResponse=await imagekit.upload({
                file:base64Image,
                fileName:`${Date.now()}.png`,
                folder:"quickgpt"
            
            })
            const reply={
                role:"assistant",
                content:uploadResponse.url,
                timeStamp:Date.now(),
                isImage:true,
                isPublished
            }
            res.json({success:true,reply})
            chat.messages.push(reply)
            await chat.save()
            await User.updateOne({_id:userId},{$inc:{credits:-2}})
            }
    catch(error)
    {
        logError("ai", error, { controller: "imageMessageController" })
        next(error)
    }
    
}
