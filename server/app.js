import http from "http";
import express from "express";
import { connectDB } from "./config/db.js";
import initializeSocket from "./socket.js";

const app = express();

const server = http.createServer(app);

const io = initializeSocket(server);


await connectDB();

app.use("/user",UserRoutes);
app.use("/conversation",Conversationroutes);
app.use("/messages",MessageRoutes);

server.listen(4001,() => {
   console.log(`server is running at ${4001}`);
})