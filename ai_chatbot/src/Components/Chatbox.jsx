import React, { useEffect, useState, useRef } from 'react';
import { useAppContext } from '../Context/AppContext';
import { assets } from '../assets/assets';
import Message from './Message'; // Ensure this path is correct
import toast from 'react-hot-toast';
const Chatbox = () => {
    const containerRef = useRef(null);
    const { selectedChat, theme, user, axios, setUser } = useAppContext();
    const [message, setMessage] = useState([]);
    const [loading, setLoading] = useState(false);
    const [prompt, setPrompt] = useState("");
    const [mode, setMode] = useState("text");
    const [isPublished, setIsPublished] = useState(false);

    // // This function now handles sending a new message
    // const onSubmit = async (e) => {
    //     e.preventDefault();
    //     if (!prompt) return; // Don't submit if the prompt is empty

    //     const userMessage = {
    //         role: 'user',
    //         content: prompt,
    //         timestamp: new Date()
    //     };

    //     // Add user's message to the state and clear the input
    //     setMessage(prevMessages => [...prevMessages, userMessage]);
    //     setPrompt("");
    //     setLoading(true);

    //     // --- Simulate a response from the AI ---
    //     setTimeout(() => {
    //         const aiResponse = {
    //             role: 'model',
    //             content: `This is a simulated response to your prompt: "${prompt}"`,
    //             timestamp: new Date()
    //         };
    //         setMessage(prevMessages => [...prevMessages, aiResponse]);
    //         setLoading(false);
    //     }, 1500); // 1.5-second delay
    // };
    const onSubmit = async (e) => {
        try {
            e.preventDefault();
            if (!user) {
                return toast("Login to send a message");
            }
            setLoading(true);
            const promptCopy = prompt;
            setPrompt("");
            setMessage(prev => [...prev, { role: 'user', content: prompt, timeStamp: new Date(), isImage: false }]);
            const { data } = await axios.post(`/api/message/${mode}`, { chatId: selectedChat._id, prompt, isPublished });
            if (data.success) {
                setMessage(prev => [...prev, data.reply]);
                if (mode === 'image') {
                    setUser((prev) => ({
                        ...prev, credits: prev.credits - 2,
                    }));
                }
                else {
                    setUser((prev) => ({
                        ...prev, credits: prev.credits - 1,
                    }));
                }
            }
            else {
                console.log("❌ BACKEND RESPONSE:", data);   // 👈 ADD THIS LINE
                toast.error(data.message);
                setPrompt(promptCopy);
            }
        } catch (error) {
            console.log("❌ AXIOS ERROR:", error.response?.data || error.message); // 👈 ADD
            toast.error(error.message);
        }
        finally {
            setPrompt("");
            setLoading(false);
        }
    }

    // This effect safely updates messages when a new chat is selected
    useEffect(() => {
        //    console.log("3. CHATBOX: Detected a new selectedChat:", selectedChat);
        //     if (selectedChat) {
        //         setMessage(selectedChat.messages || []);
        //     } else {
        //         setMessage([]); // Clear messages if no chat is selected
        //     }
        if (selectedChat) {
            setMessage(selectedChat.messages);
        }
    }, [selectedChat]);

    // This effect handles auto-scrolling to the latest message
    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [message]);

    return (
        <div className='flex-1 flex flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40'>
            {/* Chat Messages Area */}
            <div ref={containerRef} className='flex-1 overflow-y-scroll mb-5'>
                {message.length === 0 && !loading && (
                    <div className='h-full flex flex-col items-center justify-center gap-2 text-primary'>
                        <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} alt="Logo" className='w-full max-w-65 sm:max-w-68' />
                        <p className='mt-5 text-4xl sm:text-6xl text-center text-gray-400 dark:text-white'>
                            Ask me Anything!
                        </p>
                    </div>
                )}

                {/* Render all messages */}
                {message.filter(Boolean).map((msg) => (
                    <Message key={msg._id || msg.timeStamp} message={msg} />
                ))}

                {/* Loading indicator */}
                {loading && (
                    <div className='loader flex items-center gap-1.5 p-4'>
                        <div className='w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce dark:bg-white'></div>
                        <div className='w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce dark:bg-white [animation-delay:0.1s]'></div>
                        <div className='w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce dark:bg-white [animation-delay:0.2s]'></div>
                    </div>
                )}
            </div>

            {/* Image publish checkbox */}
            {mode === 'image' && (
                <label className='inline-flex items-center gap-2 mb-3 text-sm mx-auto'>
                    <p className='text-xs'>
                        Publish Generated Image to Community
                    </p>
                    <input type="checkbox" className='cursor-pointer' checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                </label>
            )}

            {/* Prompt Input Form */}
            <form onSubmit={onSubmit} className='bg-primary/20 dark:bg-[#583C79]/30 border border-primary dark:border-[#80609F]/30 rounded-full w-full max-w-2xl p-3 pl-4 mx-auto flex gap-4 items-center'>
                <select onChange={(e) => setMode(e.target.value)} value={mode} className='text-sm bg-transparent pl-3 pr-2 outline-none'>
                    <option className='dark:bg-purple-900' value="text">Text</option>
                    <option className='dark:bg-purple-900' value="image">Image</option>
                </select>
                <input
                    onChange={(e) => setPrompt(e.target.value)}
                    value={prompt}
                    type="text"
                    placeholder='Type Your Prompt here...'
                    className='flex-1 w-full text-sm outline-none bg-transparent'
                    required
                />
                <button type="submit" disabled={loading || !prompt}>
                    <img src={loading ? assets.stop_icon : assets.send_icon} alt="Send" className='w-8 cursor-pointer' />
                </button>
            </form>
        </div>
    );
};

export default Chatbox;