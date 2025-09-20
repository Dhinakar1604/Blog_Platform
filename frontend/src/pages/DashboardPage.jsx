import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/DashboardPage.css";
import { FaBlog, FaUser, FaCog, FaSignOutAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DashboardPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        const { data } = await axios.get("http://localhost:5000/api/dashboard/user", {
          withCredentials: true,
        });
        setBlogs(data.blogs || []);
        setUser(data.user || JSON.parse(localStorage.getItem("user")));
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        toast.error("Failed to load dashboard.", { autoClose: 3000 });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:5000/api/auth/logout",
        {},
        { withCredentials: true }
      );
      localStorage.removeItem("user");
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleDelete = async (blog) => {
    if (!blog) return;

    try {
      await axios.delete(`http://localhost:5000/api/blogs/${blog._id}`, {
        withCredentials: true,
      });

      setBlogs(blogs.filter((b) => b._id !== blog._id));

      toast.success("Blog deleted successfully!", {
        position: "top-right",
        theme: "light",
        autoClose: 3000,
      });
    } catch (err) {
      console.error("Delete blog error:", err);

      if (err.response?.status === 403) {
        toast.error("You are not authorized to delete this blog.", {
          position: "top-right",
          autoClose: 3000,
        });
      } else if (err.response?.status === 401) {
        toast.error("You must be logged in to delete a blog.", {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        toast.error("Failed to delete blog.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    }
  };

  if (loading) return <p className="loading-text">Loading dashboard...</p>;

  return (
    <div className="dashboard-layout">
      <ToastContainer />
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2 className="sidebar-title">✨Blog Breeze</h2>
        <ul className="sidebar-menu">
          <li onClick={() => navigate("/blogs")}>
            <FaBlog className="icon" /> All Blogs
          </li>
          <li onClick={() => setSidebarOpen(false)}>
            <FaBlog className="icon" /> My Blogs
          </li>
          <li
            onClick={() => {
              navigate("/profile");
              setSidebarOpen(false);
            }}
          >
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
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <h1 className="navbar-title">Dashboard</h1>

          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: "1rem",
              alignItems: "center",
            }}
          >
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
                transition: "background 0.3s ease",
              }}
            >
              +Post
            </button>

            <button
              className="btn btn-logout-red"
              onClick={handleLogout}
              style={{
                backgroundColor: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "8px 16px",
                cursor: "pointer",
                transition: "background 0.3s ease",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.backgroundColor = "#b91c1c")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.backgroundColor = "#dc2626")
              }
            >
              Logout
            </button>
          </div>
        </header>

        <main className="dashboard-main">
          <h1 className="dashboard-title">My Blogs</h1>

          <section className="blogs-section">
            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.length > 0 ? (
                    blogs.map((blog) => (
                      <tr key={blog._id}>
                        <td>{blog.title}</td>
                        <td>
                          {blog.status.charAt(0).toUpperCase() +
                            blog.status.slice(1).toLowerCase()}
                          {blog.isEdited && (
                            <span
                              style={{
                                marginLeft: "8px",
                                color: "#16a34a",
                                fontWeight: "bold",
                              }}
                            >
                              (Edited)
                            </span>
                          )}
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-edit"
                            onClick={() => navigate(`/edit/${blog.slug}`)}
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-delete"
                            onClick={() => handleDelete(blog)}
                          >
                            Delete
                          </button>

                          <button
                            className="btn btn-view"
                            onClick={() => navigate(`/blog/${blog.slug}`)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="no-blogs">
                        No blogs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
