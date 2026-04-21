const express = require('express');
const app = express();
require('dotenv').config();

const port = process.env.PORT;

const cookieParser = require('cookie-parser');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const { dbConnect } = require('./config/dbConnection');

dbConnect()
    .then(() => console.log("Connect to DB"))
    .catch((err) => console.log(err));

app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));



let userRouter = require('./routes/auth.routes');
let conversationRouter = require('./routes/conversation.routes');
let messageRouter = require('./routes/message.routes');

app.use('/api/auth', userRouter);
app.use('/api/conversation', conversationRouter);
app.use('/api/message', messageRouter);



app.get('/', (req, res) => {
    res.send("Hi, i am Root!");
});



const server = http.createServer(app);



const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true
    }
});



let onlineUsers = [];



const addUser = (userId, socketId) => {
    const existingUser = onlineUsers.find((u) => u.userId === userId);

    if (existingUser) {
        existingUser.socketId = socketId;
        return;
    }

    onlineUsers.push({ userId, socketId });

};



const getUser = (userId) => {
    return onlineUsers.find((u) => u.userId === userId);
};



io.on("connection", (socket) => {

    console.log("User Connected:", socket.id);




    socket.on("addUser", (userId) => {
        if (!userId) return;
        addUser(userId, socket.id);
        io.emit("getOnlineUsers", onlineUsers.map((u) => u.userId));
    });




    socket.on("sendMessage", ({ senderId, receiverId, text, conversationId, createdAt }) => {

        const user = getUser(receiverId);

        if (user) {

            io.to(user.socketId).emit("getMessage", {
                senderId,
                text,
                conversationId,
                createdAt: createdAt || new Date().toISOString()
            });

        }

    });




    socket.on("typing", ({ senderName, receiverId }) => {

        const user = getUser(receiverId);

        if (user) {

            io.to(user.socketId).emit("typing", senderName);

        }

    });

    socket.on("stopTyping", ({ receiverId }) => {
        const user = getUser(receiverId);

        if (user) {
            io.to(user.socketId).emit("stopTyping");
        }
    });




    socket.on("disconnect", () => {

        onlineUsers = onlineUsers.filter(
            (user) => user.socketId !== socket.id
        );
        io.emit("getOnlineUsers", onlineUsers.map((u) => u.userId));

        console.log("User Disconnected:", socket.id);

    });

});



server.listen(port, () => {
    console.log(`Server running on port ${port}`);
});