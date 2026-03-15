import { createContext, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { dummyChats, dummyUserData } from "../assets/assets";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
axios.defaults.baseURL = import.meta.env.VITE_SERVER_URL;
const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const [loadingUser, setLoadingUser] = useState(true);
    //     // THIS IS THE NEW WRAPPER FUNCTION
    // const selectChat = (chat) => {
    //   console.log("2. CONTEXT: State is being updated to:", chat); // <-- LOG
    //   setSelectedChat(chat); // This calls the original state setter
    // }

    const fetchUser = async () => {
        try {
            const { data } = await axios.get('/api/user/data', {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (data.success) {
                setUser(data.user);
            }
            else {
                toast.error(data.message);
            }
        }
        catch (error) {
            toast.error(error.message);
        }
        finally {
            setLoadingUser(false);
        }
    }
    const createNewChat = async () => {
        try {
            if (!user) {
                return toast("Login to create a new chat");
            }
            navigate('/');
            await axios.get('/api/chat/create', {
                headers: { Authorization: `Bearer ${token}` }
            })

            await fetchUsersChats()
        }
        catch (error) {
            toast.error("Error creating new chat");
        }
    }
    const fetchUsersChats = async () => {
        try {
            const { data } = await axios.get('/api/chat/get', {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (data.success) {
                setChats(data.chats);
                // if the user has no chats, create a new chat
                if (data.chats.length === 0) {
                    await createNewChat();
                    return fetchUsersChats();
                }
                else {
                    setSelectedChat(data.chats[0]);
                }
            }
            else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }
    useEffect(() => {
        if (user) {
            fetchUsersChats();
        }
        else {
            setChats([]);
            setSelectedChat(null);
        }
    }, [user])
    useEffect(() => {
        if (theme === "dark") {
            document.documentElement.classList.add("dark");
        }
        else {
            document.documentElement.classList.remove("dark");
        }
        localStorage.setItem("theme", theme);
    }, [theme])

    useEffect(() => {
        if (token) {
            fetchUser();
        }
        else {
            setUser(null);
            setLoadingUser(false);
        }
    }, [token])

    const value = {
        navigate, user, setUser, chats, setChats, selectedChat, setSelectedChat, theme, fetchUser,
        setTheme, createNewChat, loadingUser, fetchUsersChats, token, setToken, axios
    }
    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}
export const useAppContext = () => useContext(AppContext);