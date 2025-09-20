import Post from "../models/Post.js";

import path from "path";

export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find({ isDeleted: false })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    const formattedPosts = posts.map(post => {
      const imagePath = post.image
        ? `/uploads/${path.basename(post.image)}`
        : null;

      return {
        _id: post._id,
        title: post.title,
        slug: post.slug,
        image: imagePath,  
        content: post.content,
        createdAt: post.createdAt,
        author: post.author,
        likes: Array.isArray(post.likes) ? post.likes.filter(Boolean) : [],
        comments: post.comments || [],
      };
    });

    res.status(200).json({ posts: formattedPosts });
  } catch (err) {
    console.error("Get All Posts Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
export const getPostBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const post = await Post.findOne({ slug, isDeleted: false })
      .populate("author", "name email");

    if (!post) return res.status(404).json({ message: "Post not found" });

    const imagePath = post.image
      ? `/uploads/${path.basename(post.image)}`
      : null;

    res.status(200).json({
      _id: post._id,
      title: post.title,
      slug: post.slug,
      image: imagePath,  
      content: post.content,
      createdAt: post.createdAt,
      author: post.author,
      likes: Array.isArray(post.likes) ? post.likes.filter(Boolean) : [],
      comments: post.comments || [],
    });
  } catch (err) {
    console.error("Get Post By Slug Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const likePost = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user._id.toString();
    post.likes = Array.isArray(post.likes) ? post.likes.filter(Boolean) : [];

    const hasLiked = post.likes.includes(userId);
    if (hasLiked) {
      post.likes = post.likes.filter(id => id !== userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();
    res.status(200).json({ likeCount: post.likes.length, liked: !hasLiked });
  } catch (err) {
    console.error("Like Post Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
export const commentPost = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { postId } = req.params;
    const { text } = req.body;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const newComment = {
      user: req.user._id,
      text,
      likes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    res.status(201).json({ message: "Comment added", comment: newComment });
  } catch (err) {
    console.error("Add Comment Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
