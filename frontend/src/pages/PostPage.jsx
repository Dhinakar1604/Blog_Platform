import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Picker from "emoji-picker-react";
import { FaSmile } from "react-icons/fa";
import "../styles/PostPage.css";

const PostPage = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mainImage, setMainImage] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const navigate = useNavigate();

  const handleMainImageChange = (e) => setMainImage(e.target.files[0]);

  const handleEmojiClick = (emojiData) => {
    setContent((prev) => prev + emojiData.emoji);
    setShowEmoji(false);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!title.trim()) return toast.info("Title cannot be empty.");
  if (!content.trim()) return toast.info("Content cannot be empty.");

  try {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);

    if (mainImage) formData.append("image", mainImage);

    await axios.post("http://localhost:5000/api/blogs", formData, {
      withCredentials: true,
      headers: { "Content-Type": "multipart/form-data" },
    });

    toast.success("Blog posted successfully!", {
      position: "top-right",
      autoClose: 3000,
      style: { background: "white", color: "black" },
    });

    setTimeout(() => navigate("/dashboard"), 3000);
  } catch (err) {
    console.error("Post creation error:", err);
    toast.error("Failed to publish post", {
      position: "top-right",
      autoClose: 3000,
      style: { background: "white", color: "red" },
    });
  }
};


  return (
    <div className="blog-page">
      <ToastContainer />
      <header className="blog-header">
        <h1 className="blog-brand">✨BlogBreeze</h1>
      </header>

      <main className="blog-main">
        <section className="blog-form-wrapper">
          <form className="blog-form" onSubmit={handleSubmit}>

            <label className="blog-form-group">
              <span className="blog-form-label">Title</span>
              <input
                type="text"
                className="blog-form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter blog title..."
              />
            </label>

            <label className="blog-form-group">
              <span className="blog-form-label">Content</span>
              <div className="editor-wrapper">
                <textarea
                  className="blog-form-input"
                  style={{ minHeight: "180px", resize: "vertical" }}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your blog content..."
                />
                <div className="blog-emoji-wrapper">
                  <button
                    type="button"
                    className="blog-btn-emoji"
                    onClick={() => setShowEmoji((s) => !s)}
                  >
                    <FaSmile /> Emoji
                  </button>
                  {showEmoji && <Picker onEmojiClick={handleEmojiClick} />}
                </div>
              </div>
            </label>

            <label className="blog-form-group">
              <span className="blog-form-label">Main Image (optional)</span>
              <input
                type="file"
                className="blog-form-input"
                onChange={handleMainImageChange}
                accept="image/*"
              />
            </label>

            <button type="submit" className="blog-btn-submit">
              Publish Post
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default PostPage;
