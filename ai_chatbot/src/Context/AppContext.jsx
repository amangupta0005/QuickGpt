import { createContext, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { dummyChats, dummyUserData } from "../assets/assets";
import { useState } from "react";
const AppContext=createContext();

export const AppContextProvider=({children})=>{
    const navigate=useNavigate();
    const[user,setUser]=useState(null);   
    const[chats,setChats]=useState([]);
    const[selectedChat,setSelectedChat]=useState(null);
    const[theme,setTheme]=useState(localStorage.getItem("theme")||"light");
    // THIS IS THE NEW WRAPPER FUNCTION
const selectChat = (chat) => {
  console.log("2. CONTEXT: State is being updated to:", chat); // <-- LOG
  setSelectedChat(chat); // This calls the original state setter
}
    const fetchUser=async()=>{
        setUser(dummyUserData);
    }
    const fetchUsersChats=async()=>{
        setChats(dummyChats);
        setSelectedChat();
    }
    useEffect(()=>{
        if(user){
            fetchUsersChats();
        }
        else{
            setChats([]);
            setSelectedChat(null);
        }
    },[user])
useEffect(()=>{
    if(theme==="dark"){
        document.documentElement.classList.add("dark");
    }
    else{
        document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme",theme);
},[theme])

    useEffect(()=>{
        fetchUser();
    },[])

    const value={
        navigate,user,setUser,chats,setChats,selectedChat,setSelectedChat:selectChat,theme,fetchUser,
        setTheme
    }  
    return(
         <AppContext.Provider value={value}>
            {children}
    </AppContext.Provider>
    )
} 
export const useAppContext=()=>useContext(AppContext);