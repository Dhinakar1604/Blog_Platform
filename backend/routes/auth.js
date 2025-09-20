import express from "express";
import {
  register,
  login,
  adminLogin,
  logout,
  forgotPassword,
  resetPassword
} from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

console.log("✅ Auth routes loaded");

router.post("/register", register);
router.post("/login", login);
router.post("/admin-login", adminLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
      role: user.role,
      blocked: user.blocked,
      joined: user.createdAt,
    });
  } catch (err) {
    console.error("❌ Auth /me error:", err);
    res.status(500).json({ message: "Failed to fetch user profile" });
  }
});

router.post("/logout", authMiddleware, logout);

export default router;
