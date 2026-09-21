import React from 'react'
import { useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
   const [state, setState] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const {axios,setToken}=useAppContext();


    // const handleSubmit = async (e) => {
    //   e.preventDefault();
    //   const url=state==="login"?"/api/user/login":"/api/user/register";
    //   try {
    //         const {data}=await axios.post(url,{name,email,password});
    //         if(data.success){
    //             setToken(data.token);
    //             localStorage.setItem("token",data.token);;
    //         }
    //         else{
    //             toast.error(data.message);
    //         }
    //   } catch (error) {
    //     toast.error(error.message);
    //   }
    // }

    // In Login.jsx

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      try {
          if (state === "login") {
              // --- LOGIN LOGIC ---
              const { data } = await axios.post("/api/user/login", { email, password });

              if (data.success) {
                  // On successful login, save the token and log in
                  setToken(data.token);
                  localStorage.setItem("token", data.token);
                  toast.success("Login successful!");
              } else {
                  // This handles "Invalid email or password"
                  toast.error(data.message);
              }

          } else {
              // --- REGISTER LOGIC ---
              const { data } = await axios.post("/api/user/register", { name, email, password });

              if (data.success) {
                  // On successful register, DO NOT save the token
                  toast.success("Registration successful! Please log in.");
                  
                  // This is the fix:
                  // 1. Switch the form to login mode
                  setState("login"); 
                  // 2. Clear the name field
                  setName("");
                  setPassword("");
                  setEmail("");
              } else {
                  // This handles "User already exists"
                  toast.error(data.message);
              }
          }

      } catch (error) {
          // This "catch" block handles server errors (like 400, 500)
          if (error.response && error.response.data && error.response.data.message) {
              toast.error(error.response.data.message);
          } else {
              toast.error(error.message);
          }
      }
    }
    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const { data } = await axios.post('/api/user/google', {
                credential: credentialResponse.credential
            })
            if (data.success) {
                localStorage.setItem('token', data.token)
                setToken(data.token)
                toast.success('Logged in with Google!')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Google login failed. Please try again.')
        }
    }

  return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-gray-500 rounded-lg shadow-xl border border-gray-200 bg-white">
            <p className="text-2xl font-medium m-auto">
                <span className="text-purple-700">User</span> {state === "login" ? "Login" : "Sign Up"}
            </p>
            {state === "register" && (
                <div className="w-full">
                    <p>Name</p>
                    <input onChange={(e) => setName(e.target.value)} value={name} placeholder="type here" className="border border-gray-200 rounded w-full p-2 mt-1 outline-purple-700" type="text" required />
                </div>
            )}
            <div className="w-full ">
                <p>Email</p>
                <input onChange={(e) => setEmail(e.target.value)} value={email} placeholder="type here" className="border border-gray-200 rounded w-full p-2 mt-1 outline-purple-700" type="email" required />
            </div>
            <div className="w-full ">
                <p>Password</p>
                <input onChange={(e) => setPassword(e.target.value)} value={password} placeholder="type here" className="border border-gray-200 rounded w-full p-2 mt-1 outline-purple-700" type="password" required />
            </div>
            {state === "register" ? (
                <p>
                    Already have account? <span onClick={() => setState("login")} className="text-purple-700 cursor-pointer">click here</span>
                </p>
            ) : (
                <p>
                    Create an account? <span onClick={() => setState("register")} className="text-purple-700 cursor-pointer">click here</span>
                </p>
            )}
            <button type='submit' className="bg-purple-700 hover:bg-purple-800 transition-all text-white w-full py-2 rounded-md cursor-pointer">
                {state === "register" ? "Create Account" : "Login"}
            </button>
            {/* Divider */}
            <div className="flex items-center w-full gap-2">
                <hr className="flex-1 border-gray-200" />
                <span className="text-sm text-gray-400">or</span>
                <hr className="flex-1 border-gray-200" />
            </div>
            {/* Google Sign-In Button */}
            <div className="w-full flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => toast.error('Google login failed. Please try again.')}
                    theme="outline"
                    shape="pill"
                    text="continue_with"
                    width="300"
                />
            </div>
        </form>
  )
}

export default Login
