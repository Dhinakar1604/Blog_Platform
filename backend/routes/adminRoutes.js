import express from "express";
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js";
import {
  getAdminDashboard,
  getAllUsers,
  getUserById,
  blockUser,
  unblockUser,
  deleteUser,
  getAllBlogs,
  getBlogBySlugAdmin,
  deleteBlog,
  deleteCommentAdmin
} from "../controllers/adminController.js";
const router = express.Router();

router.use(authMiddleware, adminMiddleware);
router.get("/dashboard", getAdminDashboard);
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/block/:id", blockUser);
router.put("/unblock/:id", unblockUser);
router.delete("/users/:id", deleteUser);
router.get("/blogs", getAllBlogs);
router.get("/blogs/:slug", getBlogBySlugAdmin);
router.delete("/blogs/:id", deleteBlog);
router.delete("/blogs/:id/comments/:commentId", deleteCommentAdmin);

export default router;
