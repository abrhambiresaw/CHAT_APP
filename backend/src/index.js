import express from 'express';
import authRoutes from './routes/authRoute.js'
import messageRoutes from './routes/messageRoute.js'
import dotenv from "dotenv";

import cors from "cors";

import { connectDB } from './lib/database.js';
import cookieParser from "cookie-parser"
import { createServer } from "http";
import { Server } from "socket.io";
import { registerSocket, removeSocket } from "./controllers/messageController.js";

dotenv.config()
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true } });
app.set("io", io);

io.on("connection", (socket) => {
  const userId = socket.handshake.auth?.userId;
  if (userId) registerSocket(userId, socket.id);
  socket.on("disconnect", () => { if (userId) removeSocket(userId); });
});

const PORT = process.env.PORT || 5001

app.use(express.json()); //to extract the json data out of the body
app.use(cookieParser())
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}))

// Connect routes
app.use("/api/auth", authRoutes)
app.use("/api/message", messageRoutes)


const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
