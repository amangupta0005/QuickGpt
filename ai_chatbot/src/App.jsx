import React from 'react'
import Sidebar from './Components/Sidebar'  
import { Route, Routes, useLocation } from 'react-router-dom'
import Chatbox from './Components/Chatbox'
import Credits from './Pages/Credits'
import Community from './Pages/Community'
import { assets } from './assets/assets'
import { useState } from 'react'
import Loading from './Pages/Loading'
import './assets/prism.css'
import { useAppContext } from './Context/AppContext'
import Login from './Pages/Login'
import {Toaster} from 'react-hot-toast'
const App = () => {
  const{user,loadingUser}=useAppContext();
   const[isMenuOpen,setIsMenuOpen]=useState(false);
   const{pathname}=useLocation();
   if (pathname==='/loading'|| loadingUser) return <Loading />
  return (
    <>
    <Toaster />
    {
      !isMenuOpen && <img src={assets.menu_icon} className="absolute top-3 left-3 w-8 cursor-pointer md:hidden not-dark:invert " onClick={()=>setIsMenuOpen(true)
      } alt="" />
    }
    {user? (<div className='bg-white text-gray-800 dark:bg-gradient-to-b dark:from-[#242124] dark:to-[#000000] dark:text-white'>
       <div className='flex h-screen w-screen'>
        <Sidebar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}/>
        <Routes>
            <Route path='/' element={<Chatbox />} />
            <Route path='/credits' element={<Credits />} />
            <Route path='/community' element={<Community />} />
          </Routes> 
      </div>  
    </div>):(
      <div className='bg-gradient-to-b from-[#242124] to-[#000000] flex items-center
      justify-center h-screen w-screen'>
        <Login />
      </div>
    )}
    
     
    </>
  )
}

export default App
