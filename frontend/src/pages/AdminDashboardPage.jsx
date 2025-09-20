import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaUsers,
  FaBlog,
  FaTachometerAlt,
  FaSignOutAlt,
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import "../styles/AdminDashboard.css";

const AdminDashboardPage = () => {
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({ users: 0, blogs: 0 });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchAdminDashboard = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          "http://localhost:5000/api/admin/dashboard",
          { withCredentials: true }
        );

        setAdmin(data.admin || { name: "Admin" });
        setStats(data.stats || { users: 0, blogs: 0 });
        setRecentBlogs(data.recentBlogs || []); 
      } catch (err) {
        console.error("Admin dashboard fetch error:", err);
        toast.error("Failed to load admin dashboard", { autoClose: 3000 });
      } finally {
        setLoading(false);
      }
    };

    fetchAdminDashboard();
  }, []);

const handleLogout = async () => {
  try {
    await axios.post("http://localhost:5000/api/auth/logout", {}, { withCredentials: true });
    setAdmin(null);
    setStats({ users: 0, blogs: 0 });
    setRecentBlogs([]);

    navigate("/login", { replace: true });
  } catch (err) {
    console.error("Logout failed:", err);
    toast.error("Logout failed. Please try again.", { autoClose: 3000 });
  }
};



  if (loading)
    return <p className="loading-text">Loading admin dashboard...</p>;

  return (
    <div className="admin-layout">
      <ToastContainer />

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-sidebar-header">Blog Breeze Admin</div>
        <nav className="admin-sidebar-nav">
          <a onClick={() => navigate("/admin")}>
            <FaTachometerAlt /> Dashboard
          </a>
          <a onClick={() => navigate("/admin/users")}>
            <FaUsers /> Users
          </a>
          <a onClick={() => navigate("/admin/blogs")}>
            <FaBlog /> Blogs
          </a>
        </nav>

        <button className="admin-logout-button" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      {sidebarOpen && (
        <div
          className="admin-overlay show"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className={`admin-main-content ${sidebarOpen ? "shifted" : ""}`}>
        <header className="admin-navbar">
          <button
            className="admin-hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <h1>Admin Dashboard</h1>
          <span>Welcome, {admin?.name || "Admin"}</span>
        </header>

        <div className="admin-stats-container">
          <div className="admin-stat-card users-card">
            <FaUsers className="admin-stat-icon" />
            <div>
              <h2>{stats.users}</h2>
              <p>Total Users</p>
            </div>
          </div>

          <div className="admin-stat-card blogs-card">
            <FaBlog className="admin-stat-icon" />
            <div>
              <h2>{stats.blogs}</h2>
              <p>Total Blogs</p>
            </div>
          </div>
        </div>
        
<div className="admin-recent-blogs">
  <h2>Recent Blogs</h2>
  <ul className="admin-recent-list">
    {recentBlogs.length > 0 ? (
      recentBlogs.map((blog, idx) => (
        <li key={idx} className="admin-recent-item">
          <strong>{blog.title}</strong>
          <small>
            by {blog.author?.name || "Unknown"} |{" "}
            {new Date(blog.createdAt).toLocaleDateString()}
          </small>
        </li>
      ))
    ) : (
      <p>No recent blogs available</p>
    )}
  </ul>
</div>

      </div>
    </div>
  );
};

export default AdminDashboardPage;
