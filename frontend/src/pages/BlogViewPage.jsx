import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/BlogViewPage.css";

const BlogViewPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/blogs/${slug}`,
          { withCredentials: true } 
        );
        setBlog(data);
      } catch (err) {
        console.error("Fetch Blog Error:", err);
        alert("Blog not found or server error.");
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [slug, navigate]);

  if (loading) return <p className="loading-text">Loading blog...</p>;

  return (
    <div className="blog-view-page">
      <header className="blog-header">
        <h1 className="blog-brand">✨BlogBreeze</h1>
      </header>

      {blog && (
        <main className="blog-container">
          <h2 className="blog-title">{blog.title}</h2>
          <p className="blog-meta">
            By <strong>{blog.author.name}</strong> on{" "}
            {new Date(blog.createdAt).toLocaleDateString()}
          </p>

          {blog.image && (
            <img
              src={`http://localhost:5000/${blog.image}`}
              alt={blog.title}
              className="blog-image"
            />
          )}

          <div className="blog-content">{blog.content}</div>

          <button className="btn-back" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </main>
      )}
    </div>
  );
};

export default BlogViewPage;
