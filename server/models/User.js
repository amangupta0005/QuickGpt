import mongoose, { mongo } from "mongoose";
import bcrypt from "bcryptjs";
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        // not required for Google OAuth users
    },
    credits:{
        type:Number,
        default:20
    },
    googleId:{
        type:String,
        sparse:true  // allows multiple null values (only local users)
    },
    avatar:{
        type:String,
        default:''
    },
    authProvider:{
        type:String,
        enum:['local','google'],
        default:'local'
    }
})
//Hash password before saving (skip for Google OAuth users who have no password)
userSchema.pre('save',async function(next){
    if(!this.password || !this.isModified('password'))
    {
        return next();
    }
   const salt=await bcrypt.genSalt(10);
   this.password=await bcrypt.hash(this.password,salt);
})

const User=mongoose.model('User',userSchema)
export default User