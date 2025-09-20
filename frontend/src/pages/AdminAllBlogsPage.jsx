import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTrash, FaEye, FaUsers, FaBlog, FaTachometerAlt, FaSignOutAlt } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import "../styles/AdminDashboard.css";

const AdminAllBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, blogId: null });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/admin/blogs", {
          withCredentials: true,
        });
        setBlogs(data.blogs || []);
      } catch (err) {
        console.error("Fetch Blogs Error:", err);
        toast.error("Failed to load blogs");
      } finally {
        setLoading(false);
      }
    };

    const fetchAdmin = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/auth/me", {
          withCredentials: true,
        });
        setAdmin(data || { name: "Admin" });
      } catch (err) {
        console.error("Fetch admin error:", err);
      }
    };

    fetchAdmin();
    fetchBlogs();
  }, []);

  const handleDelete = async (blogId) => {
    try {
      await axios.delete(`http://localhost:5000/api/admin/blogs/${blogId}`, {
        withCredentials: true,
      });
      toast.success("Blog deleted successfully");
      setBlogs(blogs.filter((b) => b._id !== blogId));
    } catch (err) {
      console.error("Delete blog error:", err);
      toast.error("Failed to delete blog");
    } finally {
      setDeleteModal({ open: false, blogId: null });
    }
  };

  const openDeleteModal = (blogId) => setDeleteModal({ open: true, blogId });

  const closeDeleteModal = () => setDeleteModal({ open: false, blogId: null });

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/logout", {}, { withCredentials: true });
      setAdmin(null);
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
      toast.error("Logout failed. Please try again.", { autoClose: 3000 });
    }
  };

  if (loading) return <p className="loading-text">Loading blogs...</p>;

  return (
    <div className="admin-layout">
      <ToastContainer />

      {/* Sidebar */}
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
        <div className="admin-overlay show" onClick={() => setSidebarOpen(false)} />
      )}

      <div className={`admin-main-content ${sidebarOpen ? "shifted" : ""}`}>
        <header className="admin-navbar1">
          <button className="admin-hamburger1" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <h1>Manage Blogs</h1>
        </header>

        <div className="dashboard-main" style={{ padding: "20px" }}>
          {blogs.length > 0 ? (
            <div className="blogs-column">
              {blogs.map((blog) => {
                const stripHtml = (html) => html.replace(/<[^>]+>/g, "");
                const excerpt =
                  stripHtml(blog.content).length > 200
                    ? stripHtml(blog.content).substring(0, 200) + "..."
                    : stripHtml(blog.content);

                return (
                  <div key={blog._id} className="blog-card-column" style={{ marginBottom: "20px" }}>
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

                    <div className="blog-actions" style={{ marginTop: "10px" }}>
                      <button
                        className="btn btn-view"
                        onClick={() => navigate(`/admin/blogs/${blog.slug}`)}
                        style={{ marginRight: "10px" }}
                      >
                        <FaEye /> View
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => openDeleteModal(blog._id)}
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="no-blogs">No blogs available.</p>
          )}
        </div>
      </div>
      {deleteModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this blog?</p>
            <div className="modal-actions">
              <button className="btn btn-cancel1" onClick={closeDeleteModal}>
                Cancel
              </button>
              <button
                className="btn btn-confirm1"
                onClick={() => handleDelete(deleteModal.blogId)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAllBlogsPage;
