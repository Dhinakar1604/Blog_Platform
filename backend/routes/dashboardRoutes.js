import express from "express";
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js"; 
import User from "../models/User.js";
import Blog from "../models/Blog.js";

const router = express.Router();

router.get("/admin", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const blogs = await Blog.find().populate("author", "name email");

    res.json({ users, blogs });
  } catch (err) {
    console.error("Dashboard Admin Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/user", authMiddleware, async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id, isDeleted: false });
    res.json({ blogs });
  } catch (err) {
    console.error("Dashboard User Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
