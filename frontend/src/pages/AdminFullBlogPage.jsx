import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaEye, FaTrash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/FullBlogPage.css";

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

const AdminFullBlogPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteBlogModal, setDeleteBlogModal] = useState(false); 
  const commentsContainerRef = useRef(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          `http://localhost:5000/api/admin/blogs/${slug}`,
          { withCredentials: true }
        );

        if (!data) throw new Error("Blog not found");
        const normalizedBlog = {
          ...data,
          image: data.image ? `/${data.image.replace(/^\/+/, "")}` : null,
          comments: Array.isArray(data.comments) ? data.comments : [],
        };

        setBlog(normalizedBlog);
      } catch (err) {
        console.error("Fetch Blog Error:", err);
        toast.error("Failed to load blog. Make sure you are logged in.");
        navigate("/admin/blogs", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug, navigate]);
  const confirmDeleteComment = (id) => {
    setDeletingCommentId(id);
    setModalOpen(true);
  };

  const performDeleteComment = async () => {
    if (!deletingCommentId || !blog) return;
    const deletedId = deletingCommentId;

    setBlog((prev) => ({
      ...prev,
      comments: prev.comments.filter((c) => c._id !== deletedId),
    }));
    setModalOpen(false);
    setDeletingCommentId(null);

    try {
      await axios.delete(
        `http://localhost:5000/api/admin/blogs/${blog._id}/comments/${deletedId}`,
        { withCredentials: true }
      );
      toast.success("Comment deleted successfully.");
    } catch (err) {
      toast.error("Failed to delete comment.");
      console.error("Delete comment error:", err);
    }
  };

  const confirmDeleteBlog = () => {
    setDeleteBlogModal(true);
  };
const performDeleteBlog = async () => {
  if (!blog) return;
  setDeleteBlogModal(false);

  try {
    await axios.delete(`http://localhost:5000/api/admin/blogs/${blog._id}`, {
      withCredentials: true,
    });
    
    toast.success("Blog deleted successfully.");
    
    setTimeout(() => navigate("/admin/blogs"), 3000);
  } catch (err) {
    toast.error("Failed to delete blog.");
    console.error("Delete blog error:", err);
  }
};

  if (loading) return <p className="loading-text">Loading blog...</p>;
  if (!blog) return <p className="loading-text">Blog not found</p>;

  return (
    <div className="fb-page-outer">
      <ToastContainer />
      <button onClick={() => navigate("/admin/blogs")} className="fb-back-page">
        ← Back
      </button>

      <div className="fb-card">
        <div className="fb-header">
          <div>
            <h1 className="fb-title">{blog.title}</h1>
            <p className="fb-meta">
              By <strong>{blog.author?.name || "Anonymous"}</strong> •{" "}
              {new Date(blog.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="fb-stats">
            <div className="fb-views">
              <FaEye /> <span>{blog.views || 0}</span>
            </div>
            <button className="btn btn-danger" onClick={confirmDeleteBlog}>
              <FaTrash /> Delete Blog
            </button>
          </div>
        </div>
        <div className={`fb-content ${!blog.image ? "no-image" : ""}`}>
          {blog.image && (
            <img
              src={`http://localhost:5000${blog.image}`}
              alt={blog.title}
              className="fb-image"
            />
          )}
          <div className="fb-body">
            {blog.content.split("\n").filter(Boolean).map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        </div>
        <div className="fb-comments">
          <h3>Comments ({blog.comments?.length || 0})</h3>
          <div className="fb-comments-list" ref={commentsContainerRef}>
            {blog.comments?.length > 0 ? (
              blog.comments.map((c) => (
                <div className="fb-comment" key={c._id}>
                  <div className="fb-comment-top">
                    <div className="fb-comment-user">
                      <strong>{c.user?.name || "Unknown User"}</strong>
                      <span className="fb-comment-date">
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="fb-comment-actions">
                      <button
                        className="btn btn-danger"
                        onClick={() => confirmDeleteComment(c._id)}
                      >
                        Delete Comment
                      </button>
                    </div>
                  </div>
                  <div className="fb-comment-body">{c.text}</div>
                </div>
              ))
            ) : (
              <p className="fb-no-comments">No comments yet.</p>
            )}
          </div>
        </div>
      </div>
      <ConfirmationModal
        open={modalOpen}
        title="Delete comment? This cannot be undone."
        onConfirm={performDeleteComment}
        onCancel={() => setModalOpen(false)}
      />

      <ConfirmationModal
        open={deleteBlogModal}
        title="Delete this blog? This cannot be undone."
        onConfirm={performDeleteBlog}
        onCancel={() => setDeleteBlogModal(false)}
      />
    </div>
  );
};

export default AdminFullBlogPage;
