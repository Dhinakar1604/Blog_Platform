import express from "express";
import multer from "multer";
import {
  createBlog,
  getBlogs,
  deleteBlog,
  getBlogBySlug,
  updateBlog,
  getAllBlogs,
  toggleLikeBlog,
  addView,
  addComment,
  editComment,
  deleteComment,
  toggleLikeComment,
   getPublicBlogs,
} from "../controllers/blogController.js";

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});
const upload = multer({ storage });

router.post("/", authMiddleware, upload.single("image"), createBlog);
router.get("/", authMiddleware, getBlogs);
router.get("/all-blogs", authMiddleware, getAllBlogs);
router.get("/public", getPublicBlogs); 
router.get("/:slug", authMiddleware, getBlogBySlug);
router.put("/:slug", authMiddleware, upload.single("image"), updateBlog);
router.delete("/:id", authMiddleware, deleteBlog);

router.post("/:blogId/like", authMiddleware, toggleLikeBlog); 
router.post("/:blogId/view", authMiddleware, addView);       

router.post("/:blogId/comments", authMiddleware, addComment);                 
router.put("/:blogId/comments/:commentId", authMiddleware, editComment);       
router.delete("/:blogId/comments/:commentId", authMiddleware, deleteComment);  
router.post("/:blogId/comments/:commentId/like", authMiddleware, toggleLikeComment); 



export default router;
