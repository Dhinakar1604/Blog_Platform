import express from "express";       
import path from "path";
import Blog from "../models/Blog.js";
import mongoose from "mongoose";
import { JSDOM } from "jsdom";  

export const setupStaticFiles = (app) => {
  app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));
};


export const createBlog = async (req, res) => {
  try {
    let { title, content } = req.body;
    const image = req.file ? req.file.path.replace(/\\/g, "/") : null;

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (content) {
      const dom = new JSDOM(content);
      const editor = dom.window.document.querySelector(".ql-editor");
      if (editor) content = editor.innerHTML; 
    }

    const blog = await Blog.create({
      title,
      content,
      image,
      author: req.user._id,
      status: "published",
    });

    res.status(201).json(blog);
  } catch (err) {
    console.error("Create Blog Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getBlogs = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const blogs = await Blog.find({ author: req.user._id, isDeleted: false }).sort({ createdAt: -1 });

    blogs.forEach(blog => {
      if (blog.image) blog.image = blog.image.replace(/\\/g, "/");
      blog.likes = Array.isArray(blog.likes) ? blog.likes.filter(id => id != null) : [];
      blog.isEdited = blog.isEdited || false;  
    });

    res.status(200).json({ blogs });
  } catch (err) {
    console.error("Get Blogs Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const loggedInUserId = req.user?._id?.toString() || null;

    const blog = await Blog.findOne({ slug, isDeleted: false })
      .populate("author", "name email")
      .populate("comments.user", "name email");

    if (!blog) return res.status(404).json({ message: "Blog not found" });
    if (loggedInUserId && !blog.viewedBy.map(id => String(id)).includes(loggedInUserId)) {
      await Blog.updateOne(
        { _id: blog._id },
        { 
          $inc: { views: 1 }, 
          $addToSet: { viewedBy: loggedInUserId } 
        },
        { timestamps: false } 
      );
      blog.views += 1; 
      blog.viewedBy.push(loggedInUserId);
    }

    blog.image = blog.image ? blog.image.replace(/\\/g, "/") : null;
    blog.likes = Array.isArray(blog.likes) ? blog.likes.filter(Boolean) : [];
blog.comments = Array.isArray(blog.comments)
  ? blog.comments.map((c) => {
      let commentUser = c.user;

      if (!commentUser) {
        commentUser = { _id: null, name: "Deleted User" };
      } else if (
        typeof commentUser === "string" ||
        commentUser instanceof mongoose.Types.ObjectId
      ) {
        commentUser = { _id: String(commentUser), name: "Unknown User" };
      } else if (!commentUser.name) {
        commentUser.name = "Unknown User";
      }

      const commentUserId = commentUser._id ? String(commentUser._id) : null;

      return {
        _id: c._id ? String(c._id) : new mongoose.Types.ObjectId().toString(),
        text: c.text,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        likes: Array.isArray(c.likes) ? c.likes.filter(Boolean) : [],
        likeCount: Array.isArray(c.likes) ? c.likes.length : 0,
        user: { _id: commentUserId, name: commentUser.name },
        isOwner: loggedInUserId && commentUserId
          ? loggedInUserId === commentUserId
          : false,
      };
    })
  : [];


    blog.isEdited = blog.isEdited || false;  

    res.status(200).json(blog);
  } catch (err) {
    console.error("Get Blog By Slug Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }


    const blogAuthorId = String(blog.author?._id || blog.author);
    const loggedInUserId = String(req.user._id);

    console.log("Blog Author:", blogAuthorId);
    console.log("Logged In User:", loggedInUserId);

    if (blogAuthorId !== loggedInUserId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this blog" });
    }

    blog.isDeleted = true;
    await blog.save();

    return res.status(200).json({ message: "Blog deleted successfully" });
  } catch (err) {
    console.error("Delete Blog Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const { slug } = req.params;
    const { title, content } = req.body;
    const image = req.file ? req.file.path.replace(/\\/g, "/") : null;

    const blog = await Blog.findOne({ slug, author: req.user._id, isDeleted: false });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    let isEdited = false;

    if (title && title !== blog.title) {
      blog.title = title;
      isEdited = true;
    }

    if (content && content !== blog.content) {
      blog.content = content;
      isEdited = true;
    }

    if (image) {
      blog.image = image;
      isEdited = true;
    }
    if (isEdited) {
      blog.isEdited = true;
      await blog.save();
    }

    res.status(200).json({ message: "Blog updated successfully", blog, isEdited });
  } catch (err) {
    console.error("Update Blog Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isDeleted: false })
      .select("title slug image content createdAt author likes")
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    const formattedBlogs = blogs.map(blog => {
   const imagePath = blog.image
  ? `/${blog.image.replace(/\\/g, "/")}`  
  : null;

      const likesArray = Array.isArray(blog.likes)
        ? blog.likes.filter(id => id != null)
        : [];

      const excerpt =
        blog.content.length > 200
          ? blog.content.substring(0, 200) + "..."
          : blog.content;

      return {
        _id: blog._id,
        title: blog.title,
        slug: blog.slug,
        image: imagePath, 
        excerpt,
        createdAt: blog.createdAt,
        author: blog.author,
        likes: likesArray,
      };
    });

    res.status(200).json({ blogs: formattedBlogs });
  } catch (err) {
    console.error("Get All Blogs Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
export const toggleLikeBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const userId = req.user._id.toString();
    blog.likes = Array.isArray(blog.likes) ? blog.likes.filter(id => id != null) : [];

    const hasLiked = blog.likes.some(id => id.toString() === userId);
    if (hasLiked) blog.likes = blog.likes.filter(id => id.toString() !== userId);
    else blog.likes.push(userId);

    await blog.save();
    res.status(200).json({ likeCount: blog.likes.length, liked: !hasLiked });
  } catch (err) {
    console.error("Toggle Like Blog Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const addView = async (req, res) => {
  try {
    const { blogId } = req.params;
    if (!req.user) return res.status(401).json({ message: "Login required to count views" });

    const userId = req.user._id.toString();
    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    if (!blog.viewedBy.includes(userId)) {
      blog.views += 1;
      blog.viewedBy.push(userId);
      await blog.save();
    }

    res.status(200).json({ views: blog.views });
  } catch (err) {
    console.error("Add View Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const addComment = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { text } = req.body;
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const newComment = {
      user: req.user._id,
      text,
      likes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    blog.comments.push(newComment);
    await blog.save();

    const populatedBlog = await Blog.findById(blog._id).populate(
      "comments.user",
      "name email"
    );
    const savedComment =
      populatedBlog.comments[populatedBlog.comments.length - 1];

    res.status(201).json({
      _id: savedComment._id,
      text: savedComment.text,
      createdAt: savedComment.createdAt,
      updatedAt: savedComment.updatedAt,
      likes: Array.isArray(savedComment.likes) ? savedComment.likes : [],
      likeCount: Array.isArray(savedComment.likes)
        ? savedComment.likes.length
        : 0,
      user: savedComment.user
        ? { _id: savedComment.user._id, name: savedComment.user.name }
        : { _id: null, name: "Deleted User" },
      isOwner: String(savedComment.user?._id) === String(req.user._id),
    });
  } catch (err) {
    console.error("Add Comment Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const editComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { text } = req.body;

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const blog = await Blog.findOne({ "comments._id": commentId });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const comment = blog.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    if (!comment.user || !comment.user.equals(req.user._id)) {
      console.log("EDIT unauthorized", {
        reqUser: req.user._id.toString(),
        commentUser: comment.user ? comment.user.toString() : null,
      });
      return res.status(403).json({ message: "Not authorized to edit this comment" });
    }

    comment.text = text ?? comment.text;
    comment.updatedAt = new Date();

    await blog.save();
    await blog.populate("comments.user", "name email");

    const updatedComment = blog.comments.id(commentId);

    res.status(200).json({
      message: "Comment updated successfully",
      comment: {
        _id: updatedComment._id,
        text: updatedComment.text,
        createdAt: updatedComment.createdAt,
        updatedAt: updatedComment.updatedAt,
        likes: Array.isArray(updatedComment.likes) ? updatedComment.likes : [],
        likeCount: Array.isArray(updatedComment.likes) ? updatedComment.likes.length : 0,
        user: updatedComment.user
          ? { _id: updatedComment.user._id, name: updatedComment.user.name, email: updatedComment.user.email }
          : { _id: null, name: "Deleted User" },
      },
    });
  } catch (err) {
    console.error("Edit Comment Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const blog = await Blog.findOne({ "comments._id": commentId });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const comment = blog.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (!comment.user || !comment.user.equals(req.user._id)) {
      console.log("DELETE unauthorized", {
        reqUser: req.user._id.toString(),
        commentUser: comment.user ? comment.user.toString() : null,
      });
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    comment.deleteOne();
    await blog.save();

    res.status(200).json({ message: "Comment deleted successfully", commentId });
  } catch (err) {
    console.error("Delete Comment Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const toggleLikeComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const blog = await Blog.findOne({ "comments._id": commentId });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const comment = blog.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const userId = req.user._id.toString();
    comment.likes = Array.isArray(comment.likes) ? comment.likes.filter(id => id != null) : [];

    const hasLiked = comment.likes.some(id => id.toString() === userId);
    if (hasLiked) comment.likes = comment.likes.filter(id => id.toString() !== userId);
    else comment.likes.push(userId);

    await blog.save();

    res.status(200).json({ commentId, likeCount: comment.likes.length, liked: !hasLiked });
  } catch (err) {
    console.error("Toggle Comment Like Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPublicBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ status: "published", isDeleted: false })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    const formattedBlogs = blogs.map(blog => {
     const imagePath = blog.image
  ? `/${blog.image.replace(/\\/g, "/")}` 
  : null;


      return {
        _id: blog._id,
        title: blog.title,
        slug: blog.slug,
        image: imagePath, 
        content: blog.content,
        createdAt: blog.createdAt,
        author: blog.author,
        likes: Array.isArray(blog.likes) ? blog.likes.filter(id => id != null) : [],
      };
    });

    res.status(200).json({ blogs: formattedBlogs });
  } catch (err) {
    console.error("Get Public Blogs Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};    