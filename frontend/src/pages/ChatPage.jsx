import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { io } from "socket.io-client";

const socket = io("http://localhost:8080", {
    withCredentials: true,
});

export default function ChatPage() {
    const navigate = useNavigate();
    const userId = localStorage.getItem("id");
    const userName = localStorage.getItem("name") || "User";

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [conversationId, setConversationId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [typingUser, setTypingUser] = useState("");
    const [onlineUsers, setOnlineUsers] = useState([]);

    const typingTimeoutRef = useRef(null);
    const messageEndRef = useRef(null);


    const logoutUser = async () => {
        try {
            await axios.post(
                "http://localhost:8080/api/auth/logout",
                {},
                { withCredentials: true }
            );

            localStorage.removeItem("id");
            localStorage.removeItem("name");

            Swal.fire({
                title: "Logout Success!",
                icon: "success",
            });

            navigate("/");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error?.response?.data?.message || "Something went wrong!",
            });
        }
    };


    const startConversation = async (id) => {
        try {
            const res = await axios.post(
                `http://localhost:8080/api/conversation/start/${id}`,
                {},
                { withCredentials: true }
            );

            setConversationId(res.data._id);
            setMessages([]);
            setTypingUser("");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error?.response?.data?.message || "Something went wrong!",
            });
        }
    };


    const sendMessage = async () => {
        if (!text.trim() || !conversationId || !selectedUser?._id) return;

        try {
            const res = await axios.post(
                "http://localhost:8080/api/message/send",
                { conversationId, text: text.trim() },
                { withCredentials: true }
            );

            const message = res.data;

            setMessages((prev) => {
                if (prev.some((m) => String(m._id) === String(message._id))) return prev;
                return [...prev, message];
            });

            setText("");
            setTypingUser("");

            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            socket.emit("stopTyping", { receiverId: selectedUser._id });

            socket.emit("sendMessage", {
                senderId: userId,
                receiverId: selectedUser._id,
                text: message.text,
                conversationId,
                createdAt: message.createdAt
            });
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error?.response?.data?.message || "Something went wrong!",
            });
        }
    };


    useEffect(() => {
        const loadUsers = async () => {
            try {
                const res = await axios.get(
                    "http://localhost:8080/api/auth/getAll",
                    { withCredentials: true }
                );

                setUsers(res.data.filter((u) => String(u._id) !== String(userId)));
            } catch (error) {
                console.log(error?.response?.data?.message || error.message);
            }
        };

        loadUsers();
    }, [userId]);

    useEffect(() => {
        if (!userId) return;
        socket.emit("addUser", userId);
    }, [userId]);

    useEffect(() => {
        if (!conversationId) return;

        const loadMessages = async () => {
            try {
                const res = await axios.get(
                    `http://localhost:8080/api/message/getMsg/${conversationId}`,
                    { withCredentials: true }
                );

                setMessages(res.data);
            } catch (error) {
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: error?.response?.data?.message || "Something went wrong!",
                });
            }
        };

        loadMessages();
    }, [conversationId]);

    useEffect(() => {
        const onGetMessage = (data) => {
            if (!data?.conversationId || String(data.conversationId) !== String(conversationId)) {
                return;
            }

            setMessages((prev) => [
                ...prev,
                {
                    _id: `${Date.now()}-${Math.random()}`,
                    sender: data.senderId,
                    text: data.text,
                    conversationId: data.conversationId,
                    createdAt: data.createdAt || new Date().toISOString(),
                },
            ]);
        };

        const onTyping = (name) => {
            if (!selectedUser) return;
            setTypingUser(name);
        };

        const onStopTyping = () => setTypingUser("");
        const onGetOnlineUsers = (onlineUserIds = []) => setOnlineUsers(onlineUserIds);

        socket.on("getMessage", onGetMessage);
        socket.on("typing", onTyping);
        socket.on("stopTyping", onStopTyping);
        socket.on("getOnlineUsers", onGetOnlineUsers);

        return () => {
            socket.off("getMessage", onGetMessage);
            socket.off("typing", onTyping);
            socket.off("stopTyping", onStopTyping);
            socket.off("getOnlineUsers", onGetOnlineUsers);
        };
    }, [conversationId, selectedUser]);

    useEffect(() => {
        if (messageEndRef.current) {
            messageEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, conversationId]);

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        };
    }, []);


    const handleTyping = (e) => {
        const value = e.target.value;
        setText(value);

        if (!selectedUser?._id) return;

        socket.emit("typing", {
            senderName: userName,
            receiverId: selectedUser._id
        });

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit("stopTyping", { receiverId: selectedUser._id });
        }, 1200);
    };


    const handleOnSubmit = (e) => {
        e.preventDefault();
        sendMessage();
    };

    return (
        <div className="flex h-screen bg-slate-100">
            <aside className="w-80 border-r border-slate-200 bg-white/95 backdrop-blur flex flex-col shadow-sm">
                <div className="border-b border-slate-200 py-4 px-5 font-bold text-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                    Pulse Chat
                </div>

                <div className="p-2 space-y-2 overflow-y-auto">
                    {users.map((c) => (
                        <div
                            key={c._id}
                            onClick={() => {
                                setSelectedUser(c);
                                startConversation(c._id);
                            }}
                            className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                                selectedUser?._id === c._id
                                    ? "bg-indigo-50 border-indigo-200 shadow-sm"
                                    : "border-transparent hover:bg-slate-50"
                            }`}
                        >
                            <div className="relative">
                                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center font-semibold shadow">
                                    {c.name?.charAt(0).toUpperCase()}
                                </div>
                                {onlineUsers.includes(c._id) && (
                                    <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                                <p className="text-xs text-slate-500 truncate">{c.email}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={logoutUser}
                    className="mt-auto mx-4 mb-4 bg-red-500 hover:bg-red-600 transition-colors text-white py-2.5 rounded-xl font-medium shadow-sm"
                >
                    Logout
                </button>
            </aside>

            <main className="flex flex-1 flex-col min-w-0">
                {selectedUser ? (
                    <>
                        <header className="sticky top-0 z-10 border-b border-slate-200 px-5 py-3 bg-white/95 backdrop-blur shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center font-semibold">
                                        {selectedUser.name?.charAt(0).toUpperCase()}
                                    </div>
                                    {onlineUsers.includes(selectedUser._id) && (
                                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                                    )}
                                </div>

                                <div>
                                    <h2 className="font-semibold text-slate-800">{selectedUser.name}</h2>
                                    <p className="text-xs text-slate-500">
                                        {typingUser
                                            ? `${typingUser} is typing...`
                                            : onlineUsers.includes(selectedUser._id)
                                                ? "Online"
                                                : "Offline"}
                                    </p>
                                </div>
                            </div>
                        </header>

                        <div className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col gap-3 bg-slate-100">
                            {messages.map((m, index) => {
                                const senderId = typeof m.sender === "object" ? m.sender?._id : m.sender;
                                const isOwn = String(senderId) === String(userId);

                                return (
                                    <div
                                        key={m._id || index}
                                        className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                                    >
                                        <div
                                            className={`px-4 py-2.5 rounded-2xl max-w-xs md:max-w-md break-words shadow-sm ${
                                                isOwn
                                                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-br-md"
                                                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-md"
                                            }`}
                                        >
                                            <p>{m.text}</p>
                                            <p className={`mt-1 text-[10px] ${isOwn ? "text-indigo-100" : "text-slate-400"}`}>
                                                {m.createdAt
                                                    ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                                                    : ""}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messageEndRef} />
                        </div>

                        <div className="border-t border-slate-200 p-3 bg-white">
                            <form
                                onSubmit={handleOnSubmit}
                                className="flex gap-2 items-center"
                            >
                                <input
                                    type="text"
                                    value={text}
                                    onChange={handleTyping}
                                    placeholder="Write message..."
                                    className="flex-1 border border-slate-300 rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-slate-50"
                                />

                                <button
                                    type="submit"
                                    disabled={!text.trim() || !conversationId}
                                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-full transition-colors shadow-sm"
                                >
                                    &#10148;
                                </button>
                            </form>
                            {typingUser && (
                                <p className="text-xs text-emerald-500 mt-2 animate-pulse">
                                    {typingUser} is typing...
                                </p>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-1 items-center justify-center text-slate-400 text-lg">
                        Select a chat to start messaging
                    </div>
                )}
            </main>
        </div>
    );
}