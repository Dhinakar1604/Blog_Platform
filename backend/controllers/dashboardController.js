
import User from "../models/User.js";
import Blog from "../models/Blog.js";

export const getUserDashboard = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id });
    res.json({ user: req.user, blogs });
  } catch (error) {
    res.status(500).json({ message: "Error loading user dashboard" });
  }
};

export const getAdminDashboard = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const blogs = await Blog.find().populate("author", "name email");
    res.json({ users, blogs });
  } catch (error) {
    res.status(500).json({ message: "Error loading admin dashboard" });
  }
};
