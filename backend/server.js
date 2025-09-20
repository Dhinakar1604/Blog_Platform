import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

import Blog from "./models/Blog.js";

import authRoutes from "./routes/auth.js";
import blogRoutes from "./routes/blog.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";


dotenv.config();

const app = express();
const server = http.createServer(app);

// -------------------- Socket.IO --------------------
export const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

  // -------------------- Blog like toggle --------------------
  socket.on("clientBlogLiked", async ({ blogId, userId }) => {
    if (!blogId || !userId) return socket.emit("error", { message: "Invalid data for liking blog" });

    try {
      const blog = await Blog.findById(blogId);
      if (!blog) return socket.emit("error", { message: "Blog not found" });

      const hasLiked = blog.likes.some((id) => id.toString() === userId);
      if (hasLiked) blog.likes = blog.likes.filter((id) => id.toString() !== userId);
      else blog.likes.push(userId);

      await blog.save();

      io.emit("blogLiked", {
        blogId,
        likeCount: blog.likes.length,
        liked: !hasLiked,
      });
    } catch (err) {
      console.error("Socket Blog Like Error:", err);
      socket.emit("error", { message: "Failed to like blog" });
    }
  });

  // -------------------- Comment like toggle --------------------
  socket.on("clientCommentLiked", async ({ blogId, commentId, userId }) => {
    if (!blogId || !commentId || !userId)
      return socket.emit("error", { message: "Invalid data for liking comment" });

    try {
      const blog = await Blog.findById(blogId);
      if (!blog) return socket.emit("error", { message: "Blog not found" });

      const comment = blog.comments.id(commentId);
      if (!comment) return socket.emit("error", { message: "Comment not found" });

      const hasLiked = comment.likes.some((id) => id.toString() === userId);
      if (hasLiked) comment.likes = comment.likes.filter((id) => id.toString() !== userId);
      else comment.likes.push(userId);

      await blog.save();

      io.emit("commentLiked", {
        blogId,
        commentId,
        likeCount: comment.likes.length,
        likedByUser: !hasLiked,
      });
    } catch (err) {
      console.error("Socket Comment Like Error:", err);
      socket.emit("error", { message: "Failed to like comment" });
    }
  });

  // -------------------- Comment CRUD --------------------
  socket.on("clientNewComment", async ({ blogId, comment }) => {
    if (!blogId || !comment) return socket.emit("error", { message: "Invalid data for new comment" });

    try {
      const blog = await Blog.findById(blogId);
      if (!blog) return socket.emit("error", { message: "Blog not found" });

      blog.comments.push(comment);
      await blog.save();

      // Broadcast new comment
      io.emit("commentAdded", { blogId, comment });
    } catch (err) {
      console.error("Socket Comment Add Error:", err);
      socket.emit("error", { message: "Failed to add comment" });
    }
  });

  socket.on("clientCommentUpdated", ({ blogId, comment }) => {
    if (!blogId || !comment) return socket.emit("error", { message: "Invalid data for comment update" });
    try {
      io.emit("commentUpdated", { blogId, commentId: comment._id, updatedComment: comment });
    } catch (err) {
      console.error("Socket Comment Update Error:", err);
      socket.emit("error", { message: "Failed to update comment" });
    }
  });

  socket.on("clientCommentDeleted", ({ blogId, commentId }) => {
    if (!blogId || !commentId) return socket.emit("error", { message: "Invalid data for comment deletion" });
    try {
      io.emit("commentDeleted", { blogId, commentId });
    } catch (err) {
      console.error("Socket Comment Delete Error:", err);
      socket.emit("error", { message: "Failed to delete comment" });
    }
  });

  // -------------------- Blog views --------------------
  socket.on("clientBlogViewed", ({ blogId, views }) => {
    if (!blogId) return socket.emit("error", { message: "Invalid data for blog views" });
    try {
      io.emit("blogViewed", { blogId, views });
    } catch (err) {
      console.error("Socket Blog View Error:", err);
      socket.emit("error", { message: "Failed to update views" });
    }
  });

  socket.on("disconnect", () => {
    console.log("🔌 User disconnected:", socket.id);
  });
});

// -------------------- Middleware --------------------
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);


app.get("/", (req, res) => {
  res.send("🚀 Blogging Platform API is running...");
});

app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err.stack);
  res.status(err.status || 500).json({ message: err.message || "Something went wrong!" });
});

// -------------------- MongoDB --------------------
mongoose
  .connect(process.env.MONGO_URI, { autoIndex: true })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

const shutdown = async () => {
  console.log("🛑 Shutting down server...");

  io.sockets.sockets.forEach((socket) => socket.disconnect(true));
  server.close(async () => {
    console.log("✅ Server closed.");
    await mongoose.connection.close();
    console.log("✅ MongoDB disconnected.");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("⚠️ Force exit due to hanging connections");
    process.exit(1);
  }, 5000);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
