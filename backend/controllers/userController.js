import User from "../models/User.js";
import mongoose from "mongoose";

export const getProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    res.json(req.user); 
  } catch (err) {
    console.error("GetProfile Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, username, bio } = req.body;
    const updates = {};

    if (name?.trim()) updates.name = name.trim();
    if (bio !== undefined) updates.bio = bio.trim();

    if (username?.trim()) {
      const existingUser = await User.findOne({ username: username.trim() });
      if (existingUser && existingUser._id.toString() !== req.user._id.toString()) {
        return res.status(400).json({ message: "Username already taken" });
      }
      updates.username = username.trim();
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.json(updatedUser);
  } catch (err) {
    console.error("UpdateProfile Error:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};
export const updateProfileImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const profileImageUrl = `${req.protocol}://${req.get("host")}/uploads/profileImages/${req.file.filename}`;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: profileImageUrl },
      { new: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.json(updatedUser);
  } catch (err) {
    console.error("UpdateProfileImage Error:", err);
    res.status(500).json({ message: "Failed to update profile image" });
  }
};
export const getPublicProfile = async (req, res) => {
  try {
    const { idOrUsername } = req.params;
    let user = null;

    if (mongoose.Types.ObjectId.isValid(idOrUsername)) {
      user = await User.findById(idOrUsername).select("-password");
    }
    if (!user) {
      user = await User.findOne({ username: idOrUsername }).select("-password");
    }

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("GetPublicProfile Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
