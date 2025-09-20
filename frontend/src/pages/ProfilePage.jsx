import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/ProfilePage.css";
import { useNavigate } from "react-router-dom";
import {
  FaBlog,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaEdit,
  FaUpload,
  FaCalendarAlt,
  FaEnvelope,
  FaIdBadge,
} from "react-icons/fa";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState({ name: false, bio: false, username: false });
  const [newName, setNewName] = useState("");
  const [newBio, setNewBio] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("http://localhost:5000/api/users/profile", {
        withCredentials: true,
      });
      setUser(data);
      setNewName(data?.name || "");
      setNewBio(data?.bio || "");
      setNewUsername(data?.username || "");
    } catch (err) {
      console.error("Profile fetch error:", err);
      toast.error("Failed to load profile", { autoClose: 3000 });
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdate = async (field) => {
    const payload = {};
    if (field === "name") {
      if (!newName.trim()) return toast.error("Name cannot be empty.");
      payload.name = newName.trim();
    } else if (field === "bio") {
      payload.bio = newBio.trim();
    } else if (field === "username") {
      if (!newUsername.trim()) return toast.error("Username cannot be empty.");
      payload.username = newUsername.trim();
    }

    try {
      const { data } = await axios.put(
        "http://localhost:5000/api/users/profile",
        payload,
        { withCredentials: true }
      );
      setUser(data);
      setEditMode((prev) => ({ ...prev, [field]: false }));
      toast.success(`${field} updated successfully!`);
    } catch (err) {
      console.error("Update error:", err);
      toast.error(err.response?.data?.message || "Failed to update.");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      const { data } = await axios.put(
        "http://localhost:5000/api/users/profile/image",
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setUser(data);
      toast.success("Profile image updated!");
    } catch (err) {
      console.error("Image upload error:", err);
      toast.error(err.response?.data?.message || "Failed to upload image");
    }
  };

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

  if (loading) return <p className="pp-loading-text">Loading profile...</p>;

  return (
    <div className="dashboard-layout">
      <ToastContainer />

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2 className="sidebar-title">✨ Blog Breeze</h2>
        <ul className="sidebar-menu">
          <li
            onClick={() => {
              navigate("/blogs");
              setSidebarOpen(false);
            }}
          >
            <FaBlog className="icon" /> All Blogs
          </li>
          <li
            onClick={() => {
              navigate("/dashboard");
              setSidebarOpen(false);
            }}
          >
            <FaBlog className="icon" /> My Blogs
          </li>
          <li onClick={() => setSidebarOpen(false)}>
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
          <h1 className="navbar-title">My Profile</h1>
          <div className="pp-navbar-right">
            <span>Welcome, {user?.name || "User"}</span>
            <button className="pp-btn-post" onClick={() => navigate("/post")}>
              +Post
            </button>
          </div>
        </header>

        <main className="pp-main">
          <h1 className="pp-title">Profile Details</h1>
          <div className="pp-card">

            <div className="pp-image-section">
              <img
                src={user?.profileImage || "https://via.placeholder.com/150"}
                alt="Profile"
                className="pp-image"
              />
              <label htmlFor="upload" className="pp-upload-btn">
                <FaUpload /> Change Photo
              </label>
              <input
                id="upload"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageUpload}
              />
            </div>

            <div className="pp-info">
 
              <div className="pp-field">
                <label>
                  <FaIdBadge /> Name:
                </label>
                {editMode.name ? (
                  <div className="pp-edit-group">
                    <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} />
                    <button className="pp-btn-save" onClick={() => handleUpdate("name")}>
                      Save
                    </button>
                    <button
                      className="pp-btn-cancel"
                      onClick={() => {
                        setNewName(user?.name || "");
                        setEditMode((prev) => ({ ...prev, name: false }));
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="pp-field-display">
                    <span>{user?.name || "N/A"}</span>
                    <button
                      className="pp-btn-edit"
                      onClick={() => setEditMode((prev) => ({ ...prev, name: true }))}
                    >
                      <FaEdit /> Edit
                    </button>
                  </div>
                )}
              </div>

              <div className="pp-field">
                <label>
                  <FaUser /> Username:
                </label>
                {editMode.username ? (
                  <div className="pp-edit-group">
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                    />
                    <button className="pp-btn-save" onClick={() => handleUpdate("username")}>
                      Save
                    </button>
                    <button
                      className="pp-btn-cancel"
                      onClick={() => {
                        setNewUsername(user?.username || "");
                        setEditMode((prev) => ({ ...prev, username: false }));
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="pp-field-display">
                    <span>{user?.username || "N/A"}</span>
                    <button
                      className="pp-btn-edit"
                      onClick={() => setEditMode((prev) => ({ ...prev, username: true }))}
                    >
                      <FaEdit /> Edit
                    </button>
                  </div>
                )}
              </div>

              <div className="pp-field">
                <label>
                  <FaCog /> Bio:
                </label>
                {editMode.bio ? (
                  <div className="pp-edit-group">
                    <textarea value={newBio} onChange={(e) => setNewBio(e.target.value)} />
                    <button className="pp-btn-save" onClick={() => handleUpdate("bio")}>
                      Save
                    </button>
                    <button
                      className="pp-btn-cancel"
                      onClick={() => {
                        setNewBio(user?.bio || "");
                        setEditMode((prev) => ({ ...prev, bio: false }));
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="pp-field-display">
                    <span>{user?.bio || "No bio added yet"}</span>
                    <button
                      className="pp-btn-edit"
                      onClick={() => setEditMode((prev) => ({ ...prev, bio: true }))}
                    >
                      <FaEdit /> Edit
                    </button>
                  </div>
                )}
              </div>

              <div className="pp-field">
                <label>
                  <FaEnvelope /> Email:
                </label>
                <span>{user?.email || "N/A"}</span>
              </div>

              <div className="pp-field">
                <label>
                  <FaCalendarAlt /> Joined:
                </label>
                <span>
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
