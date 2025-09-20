import User from "../models/User.js";
import Blog from "../models/Blog.js";

export const getAdminDashboard = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const blogCount = await Blog.countDocuments();
    const recentBlogs = await Blog.find({ status: "published", isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("title author createdAt")
      .populate("author", "name"); 

    res.json({
      message: "Admin dashboard data",
      admin: { name: req.user.name }, 
      stats: {
        users: userCount,
        blogs: blogCount,
      },
      recentBlogs,
    });
  } catch (err) {
    console.error("Admin dashboard error:", err);
    res.status(500).json({ message: "Failed to fetch admin dashboard data" });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); 
    res.json({ users });
  } catch (err) {
    console.error("Get all users error:", err);
    res.status(500).json({ message: "Server error while fetching users" });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    console.error("Get user by ID error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const blockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { blocked: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User blocked", user });
  } catch (err) {
    console.error("Block user error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { blocked: false },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User unblocked", user });
  } catch (err) {
    console.error("Unblock user error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllBlogs = async (req, res) => {
  try {
    
    const blogs = await Blog.find({ isDeleted: false })
      .populate("author", "name email") 
      .sort({ createdAt: -1 }); 

    const formattedBlogs = blogs.map((blog) => {
      return {
        _id: blog._id,
        title: blog.title,
        slug: blog.slug,
        content: blog.content,
        createdAt: blog.createdAt,
        author: blog.author,
        likes: Array.isArray(blog.likes) ? blog.likes.filter(Boolean) : [],
        image: blog.image ? `/${blog.image.replace(/\\/g, "/")}` : null, 
      };
    });

    res.status(200).json({ blogs: formattedBlogs });
  } catch (err) {
    console.error("Admin get all blogs error:", err);
    res.status(500).json({ message: "Server error fetching blogs" });
  }
};
export const getBlogBySlugAdmin = async (req, res) => {
  try {
    const { slug } = req.params;
    if (!slug) return res.status(400).json({ message: "Slug is required" });

    const blog = await Blog.findOne({ slug, isDeleted: false }).lean();

    if (!blog) return res.status(404).json({ message: "Blog not found" });

    blog.image = blog.image ? `/${blog.image.replace(/\\/g, "/")}` : null;


    blog.likes = Array.isArray(blog.likes) ? blog.likes.filter(Boolean) : [];

    blog.comments = Array.isArray(blog.comments)
      ? blog.comments.map((c) => ({
          _id: c._id,
          text: c.text || "",
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
          likes: Array.isArray(c.likes) ? c.likes.filter(Boolean) : [],
          likeCount: Array.isArray(c.likes) ? c.likes.length : 0,
          user: c.user
            ? { _id: c.user._id, name: c.user.name, email: c.user.email }
            : { _id: null, name: "Deleted User" },
        }))
      : [];

    res.status(200).json(blog);
  } catch (err) {
    console.error("Admin fetch blog error:", err);
    res.status(500).json({ message: "Server error fetching blog" });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json({ message: "Blog deleted successfully" });
  } catch (err) {
    console.error("Delete blog error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteCommentAdmin = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    blog.comments = blog.comments.filter(c => c._id.toString() !== commentId);
    await blog.save();

    res.json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("Delete comment error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
