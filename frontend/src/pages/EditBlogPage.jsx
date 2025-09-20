import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/PostPage.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const EditBlogPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [loading, setLoading] = useState(true);
useEffect(() => {
  const fetchBlog = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:5000/api/blogs/${slug}`,
        { withCredentials: true }
      );

      setTitle(data.title);
      setContent(data.content);
      setExistingImage(data.image);
    } catch (err) {
      console.error("Fetch Blog Error:", err);
      toast.error("Blog not found or server error");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  fetchBlog();
}, [slug, navigate]);

  const handleImageChange = (e) => setImage(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    if (image) formData.append("image", image);

    try {
      await axios.put(
        `http://localhost:5000/api/blogs/${slug}`,
        formData,
        { withCredentials: true } 
      );
      toast.success("Blog updated successfully!", {
        position: "top-right",
        autoClose: 3000,
      });
      setTimeout(() => navigate("/dashboard"), 3000);
    } catch (err) {
      console.error("Edit Blog Error:", err);
      toast.error("Failed to update blog");
    }
  };

  if (loading) return <p className="loading-text">Loading blog...</p>;

  return (
    <div className="post-page">
      <ToastContainer />
      <header className="post-header">
        <h1 className="post-brand">✨BlogBreeze - Edit Blog</h1>
      </header>

      <main className="post-container">
        <form className="post-form" onSubmit={handleSubmit}>
          <label>
            <span className="form-label">Title</span>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <label>
            <span className="form-label">Content</span>
            <textarea
              className="form-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              required
            />
          </label>

          <label>
            <span className="form-label">Upload Image</span>
            <input
              type="file"
              className="form-input"
              onChange={handleImageChange}
              accept="image/*"
            />
          </label>

          {existingImage && !image && (
            <img
              src={`http://localhost:5000/${existingImage}`}
              alt="Existing"
              style={{ maxWidth: "300px", marginTop: "1rem" }}
            />
          )}

          <button type="submit" className="btn-post">
            Update Blog
          </button>
        </form>
      </main>
    </div>
  );
};

export default EditBlogPage;
