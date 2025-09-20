import express from "express";
import { getAllPosts, getPostBySlug, likePost, commentPost } from "../controllers/postController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllPosts);

router.get("/:slug", getPostBySlug);
router.post("/:postId/like", authMiddleware, likePost);

router.post("/:postId/comment", authMiddleware, commentPost);

export default router;
