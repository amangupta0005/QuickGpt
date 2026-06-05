import mongoose from "mongoose";
import { logError } from "../utils/logger.js";
const connectDB=async()=>
{
    try
    {
        mongoose.connection.on('connected',()=> console.log("database connected"))
        await mongoose.connect(`${process.env.MONGODB_URI}`)
    }
    catch(error)
    {
        logError("database", error)
    }
}   
export default connectDB
