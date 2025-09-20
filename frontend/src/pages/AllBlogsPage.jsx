import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaBlog, FaUser, FaCog, FaSignOutAlt } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/DashboardPage.css";

const AllBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
useEffect(() => {
  const fetchBlogs = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/blogs/public");
      setBlogs(data.blogs);
    } catch (err) {
      console.error("Fetch Blogs Error:", err);
      toast.error("Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  fetchBlogs();
  const savedUser = JSON.parse(localStorage.getItem("user"));
  setUser(savedUser || null);
}, []);


  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/logout", {}, { withCredentials: true });
      localStorage.removeItem("user");
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
      toast.error("Logout failed");
    }
  };

  if (loading) return <p className="loading-text">Loading blogs...</p>;

  return (
    <div className="dashboard-layout">
      <ToastContainer />
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2 className="sidebar-title">✨Blog Breeze</h2>
        <ul className="sidebar-menu">
          <li onClick={() => navigate("/blogs")}>
            <FaBlog className="icon" /> All Blogs
          </li>
          <li onClick={() => navigate("/dashboard")}>
            <FaBlog className="icon" /> My Blogs
          </li>
           <li onClick={() => { navigate("/profile"); setSidebarOpen(false); }}>
  <FaUser className="icon" /> Profile
</li>

          <li onClick={() => setSidebarOpen(false)}>
            <FaCog className="icon" /> Settings
          </li>
        </ul>

        <div className="sidebar-footer">
          <button className="btn btn-logout" onClick={handleLogout}>
            <FaSignOutAlt className="icon" /> Logout
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="navbar">
          <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <h1 className="navbar-title">All Blogs</h1>

          <div style={{ marginLeft: "auto", display: "flex", gap: "1rem", alignItems: "center" }}>
            <span>Welcome, {user?.name || "User"}</span>
            <button
              className="btn btn-logout-red"
              onClick={() => navigate("/post")}
              style={{
                backgroundColor: "#0bcc65ff",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "8px 16px",
                cursor: "pointer",
              }}
            >
              +Post
            </button>
          </div>
        </header>

        <main className="dashboard-main">
          <h1 className="dashboard-title">Explore Blogs</h1>
<section className="blogs-section">
  {blogs.length > 0 ? (
    <div className="blogs-column">
      {blogs.map((blog) => {
        const stripHtml = (html) => html.replace(/<[^>]+>/g, '');
        const excerpt = stripHtml(blog.content).length > 200
          ? stripHtml(blog.content).substring(0, 200) + "..."
          : stripHtml(blog.content);

        return (
          <div key={blog._id} className="blog-card-column">
            <h3 className="blog-title">{blog.title}</h3>
            <p className="blog-meta">
              By <b>{blog.author?.name || "Anonymous"}</b> •{" "}
              {new Date(blog.createdAt).toLocaleDateString()}
            </p>

            {blog.image && (
              <img
                src={`http://localhost:5000${blog.image}`}
                alt={blog.title}
                className="blog-card-image"
              />
            )}
            <p className="blog-excerpt">{excerpt}</p>

         <div className="blog-actions">
  <button
    className="btn btn-view"
    onClick={() => navigate(`/blogs/${blog.slug}`)}
  >
    Read More
  </button>

{blog.author?._id && (
  <button
    className="btn btn-profile"
    onClick={() => navigate(`/user/${blog.author._id}`)}
  >
    View Profile
  </button>
)}

</div>

          </div>
        );
      })}
    </div>
  ) : (
    <p className="no-blogs">No blogs available.</p>
  )}
</section>

        </main>
      </div>
    </div>
  );
};

export default AllBlogsPage;
