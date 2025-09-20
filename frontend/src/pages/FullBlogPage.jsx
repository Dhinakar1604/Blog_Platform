import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaHeart, FaRegHeart, FaEye, FaSmile } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import io from "socket.io-client";
import Picker from "emoji-picker-react";
import "react-toastify/dist/ReactToastify.css";
import "../styles/FullBlogPage.css";

const SOCKET_URL = "http://localhost:5000";
const socket = io(SOCKET_URL, { autoConnect: false });

const ConfirmationModal = ({ open, title, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fb-modal-overlay">
      <div className="fb-modal">
        <h4>{title}</h4>
        <div className="fb-modal-actions">
          <button className="btn btn-danger" onClick={onConfirm}>
            Yes
          </button>
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const FullBlogPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [user, setUser] = useState(null);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);

  const commentsContainerRef = useRef(null);
  const editRefs = useRef({});
  const blogRef = useRef(blog);

  const getCommentUserId = (u) => {
    if (!u) return null;
    if (typeof u === "string") return u;
    if (u._id) return String(u._id);
    return null;
  };

  const normalizeComment = (c) => {
    const commentUserId = getCommentUserId(c.user);
    const currentUserId = user?._id ? String(user._id) : null;
    return {
      _id: String(c._id),
      text: c.text,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      likes: Array.isArray(c.likes) ? c.likes.filter(Boolean) : [],
      likeCount: Array.isArray(c.likes) ? c.likes.length : 0,
      user: {
        _id: commentUserId,
        name: c.user?.name || "Deleted User",
      },
      likedByUser: currentUserId
        ? (Array.isArray(c.likes) ? c.likes.some((id) => String(id) === currentUserId) : false)
        : false,
      isOwner: currentUserId && commentUserId ? currentUserId === commentUserId : false,
    };
  };

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    setUser(savedUser || null);
  }, []);

  useEffect(() => {
    blogRef.current = blog;
  }, [blog]);

  useEffect(() => {
    socket.connect();

    socket.on("connect", () => console.log("Socket connected:", socket.id));

    socket.on("blogUpdated", (updatedBlog) => {
      if (blogRef.current?._id === updatedBlog._id) {
        setBlog((prev) => ({ ...prev, ...updatedBlog }));
      }
    });

    socket.on("blogLiked", ({ blogId, likeCount, liked }) => {
      if (blogRef.current?._id === blogId) {
        setBlog((prev) => ({ ...prev, likeCount, likedByUser: liked }));
      }
    });

    socket.on("commentAdded", ({ blogId, comment }) => {
      if (blogRef.current?._id !== blogId) return;
      setBlog((prev) => ({ ...prev, comments: [...prev.comments, normalizeComment(comment)] }));
    });

    socket.on("commentUpdated", ({ blogId, commentId, updatedComment }) => {
      if (blogRef.current?._id !== blogId) return;
      setBlog((prev) => ({
        ...prev,
        comments: prev.comments.map((c) => (c._id === commentId ? normalizeComment(updatedComment) : c)),
      }));
    });

    socket.on("commentDeleted", ({ blogId, commentId }) => {
      if (blogRef.current?._id !== blogId) return;
      setBlog((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c._id !== commentId),
      }));
    });

    socket.on("commentLiked", ({ blogId, commentId, likeCount, likedByUser }) => {
      if (blogRef.current?._id !== blogId) return;
      setBlog((prev) => ({
        ...prev,
        comments: prev.comments.map((c) => (c._id === commentId ? { ...c, likeCount, likedByUser } : c)),
      }));
    });

    socket.on("blogViewed", ({ blogId, views }) => {
      if (blogRef.current?._id === blogId) {
        setBlog((prev) => ({ ...prev, views }));
      }
    });

    socket.on("disconnect", () => console.log("Socket disconnected"));

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`http://localhost:5000/api/blogs/${slug}`, {
          withCredentials: true,
        });

        if (!data) throw new Error("Blog not found");

        if (data.image && !data.image.startsWith("http")) {
          data.image = `http://localhost:5000/${data.image}`;
        }

        const likesArray = Array.isArray(data.likes) ? data.likes : [];
        data.likeCount = likesArray.length;
        data.likedByUser = user ? likesArray.some((id) => String(id) === String(user._id)) : false;

        data.comments = (Array.isArray(data.comments) ? data.comments : []).map(normalizeComment);

        setBlog(data);

        if (user) {
          const viewRes = await axios.post(
            `http://localhost:5000/api/blogs/${data._id}/view`,
            {},
            { withCredentials: true }
          );
          setBlog((prev) => ({ ...prev, views: viewRes.data.views }));
        }
      } catch (err) {
        console.error("Fetch Blog Error:", err);
        toast.error("Failed to load blog.");
        navigate("/", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [slug, navigate, user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (commentsContainerRef.current && !commentsContainerRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleLikeBlog = async () => {
    if (!user) return toast.info("Please log in to like posts.");
    try {
      const { data } = await axios.post(
        `http://localhost:5000/api/blogs/${blog._id}/like`,
        {},
        { withCredentials: true }
      );
      setBlog((prev) => ({ ...prev, likeCount: data.likeCount, likedByUser: data.liked }));
      socket.emit("clientBlogLiked", { blogId: blog._id });
    } catch {
      toast.error("Could not like post.");
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.info("Please log in to comment.");
    if (!commentText.trim()) return;

    try {
      const { data } = await axios.post(
        `http://localhost:5000/api/blogs/${blog._id}/comments`,
        { text: commentText },
        { withCredentials: true }
      );
      setBlog((prev) => ({ ...prev, comments: [...prev.comments, normalizeComment(data)] }));
      setCommentText("");
    } catch {
      toast.error("Failed to post comment.");
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!user) return toast.info("Please log in to like comments.");
    try {
      const { data } = await axios.post(
        `http://localhost:5000/api/blogs/${blog._id}/comments/${commentId}/like`,
        {},
        { withCredentials: true }
      );
      setBlog((prev) => ({
        ...prev,
        comments: prev.comments.map((c) =>
          c._id === commentId ? { ...c, likeCount: data.likeCount, likedByUser: data.liked } : c
        ),
      }));
      socket.emit("clientCommentLiked", { blogId: blog._id, commentId });
    } catch {
      toast.error("Unable to like comment.");
    }
  };

const startEditComment = (c) => {
  setEditingCommentId(c._id);
  setEditingText(c.text);
  setOpenMenuId(null);
};

const cancelEdit = () => {
  setEditingCommentId(null);
  setEditingText("");
};

const saveEdit = async (commentId) => {
  if (!editingText.trim()) return toast.info("Comment cannot be empty.");

  try {
    const { data } = await axios.put(
      `http://localhost:5000/api/blogs/${blog._id}/comments/${commentId}`,
      { text: editingText },
      { withCredentials: true }
    );

    setBlog((prev) => ({
      ...prev,
      comments: prev.comments.map((c) =>
        c._id === commentId ? { ...c, text: data.comment.text } : c
      ),
    }));

    setEditingCommentId(null);
    setEditingText("");

    socket.emit("clientCommentUpdated", { blogId: blog._id, comment: data.comment });
     toast.success("Comment edited successfully.");
  } catch {
    toast.info("You can edit your own comment only.");

  }
};

const confirmDeleteComment = (id) => {
  setDeletingCommentId(id);
  setModalOpen(true);
};

const performDeleteComment = async () => {
  if (!deletingCommentId) return;

  setBlog((prev) => ({
    ...prev,
    comments: prev.comments.filter((c) => c._id !== deletingCommentId),
  }));

  setModalOpen(false);
  const deletedId = deletingCommentId;
  setDeletingCommentId(null);

  try {
    await axios.delete(
      `http://localhost:5000/api/blogs/${blog._id}/comments/${deletedId}`,
      { withCredentials: true }
    );
    socket.emit("clientCommentDeleted", { blogId: blog._id, commentId: deletedId });
     toast.success("Comment deleted successfully.");
  } catch {
    toast.info("You can delete your own comment only.");

    setBlog((prev) => ({
      ...prev,
      comments: [...prev.comments, blog.comments.find(c => c._id === deletedId)].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    }));
  }
};

  const handleEmojiClick = (emojiData) => {
    setCommentText((prev) => prev + emojiData.emoji);
    setShowEmoji(false);
  };

  if (loading) return <p className="loading-text">Loading blog...</p>;
  if (!blog) return <p className="loading-text">Blog not found</p>;

  return (
    <div className="fb-page-outer">
      <ToastContainer />
      <button onClick={() => navigate("/blogs")} className="fb-back-page">
        ← Back
      </button>

      <div className="fb-card">
   
        <div className="fb-header">
          <div>
            <h1 className="fb-title">{blog.title}</h1>
            <p className="fb-meta">
              By <strong>{blog.author?.name || "Anonymous"}</strong> • {new Date(blog.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="fb-stats">
            <div className="fb-views"><FaEye /> <span>{blog.views || 0}</span></div>
            <button className={`fb-like-btn ${blog.likedByUser ? "liked" : ""}`} onClick={handleLikeBlog}>
              {blog.likedByUser ? <FaHeart /> : <FaRegHeart />} <span className="fb-like-count">{blog.likeCount || 0}</span>
            </button>
          </div>
        </div>

        <div className={`fb-content ${!blog.image ? "no-image" : ""}`}>
          {blog.image && <img src={blog.image} alt={blog.title} className="fb-image" />}
          <div className="fb-body">
            {blog.content.split("\n").filter(Boolean).map((line, idx) => <p key={idx}>{line}</p>)}
            <div className="fb-tags">{(blog.tags || []).map((t) => <span key={t} className="fb-tag">#{t}</span>)}</div>
          </div>
        </div>

        <div className="fb-comments">
          <form className="fb-comment-form" onSubmit={handleComment}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={user ? "Write a comment..." : "Login to post a comment"}
              readOnly={!user}
            />
            <div className="fb-comment-form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowEmoji((s) => !s)}>
                <FaSmile /> Emoji
              </button>
              <button type="submit" className="btn btn-view" disabled={!user}>
                Post Comment
              </button>
            </div>
            {showEmoji && <Picker onEmojiClick={handleEmojiClick} />}
          </form>

          <h3>Comments ({blog.comments.length})</h3>
          <div className="fb-comments-list" ref={commentsContainerRef}>
            {blog.comments.length > 0 ? blog.comments.map((c) => (
              <div className="fb-comment" key={c._id}>
                <div className="fb-comment-top">
                  <div className="fb-comment-user">
                    <strong>{c.user?.name || "Unknown User"}</strong>
                    <span className="fb-comment-date">{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="fb-comment-actions">
                    <button className="fb-comment-like" onClick={() => handleLikeComment(c._id)}>
                      <FaHeart /> <span>{c.likeCount || 0}</span>
                    </button>
                    <div className="fb-comment-menu-wrapper">
                      <button
                        className="fb-comment-menu-btn"
                        onClick={(e) => { e.stopPropagation(); setOpenMenuId((prev) => (prev === c._id ? null : c._id)); }}
                      >⋮</button>
                      <div className={`fb-comment-menu ${openMenuId === c._id ? "visible" : ""}`}>
                        <button className="fb-comment-menu-item" onClick={() => startEditComment(c)}>Edit</button>
                        <button className="fb-comment-menu-item fb-danger" onClick={() => confirmDeleteComment(c._id)}>Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="fb-comment-body">
                  {editingCommentId === c._id ? (
                    <div className="fb-edit-area">
                      <textarea ref={(el) => (editRefs.current[c._id] = el)} value={editingText} onChange={(e) => setEditingText(e.target.value)} />
                      <div className="fb-edit-actions">
                        <button className="btn btn-view" onClick={() => saveEdit(c._id)}>Save</button>
                        <button className="btn btn-secondary" onClick={cancelEdit}>Cancel</button>
                      </div>
                    </div>
                  ) : <div>{c.text}</div>}
                </div>
              </div>
            )) : <p className="fb-no-comments">No comments yet. Be the first!</p>}
          </div>
        </div>
      </div>

      <ConfirmationModal open={modalOpen} title="Delete comment? This cannot be undone." onConfirm={performDeleteComment} onCancel={() => setModalOpen(false)} />
    </div>
  );
};

export default FullBlogPage;
