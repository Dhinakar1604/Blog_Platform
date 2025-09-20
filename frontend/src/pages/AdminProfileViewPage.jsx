import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/ProfileViewPage.css";
import { useParams, useNavigate } from "react-router-dom";
import { FaUser, FaCalendarAlt, FaEnvelope, FaIdBadge } from "react-icons/fa";

const AdminProfileViewPage = () => {
  const { userId } = useParams(); 
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `http://localhost:5000/api/admin/users/${userId}`,
        { withCredentials: true }
      );

      setUser(data.user || data);
    } catch (err) {
      console.error("Admin profile fetch error:", err);
      toast.error("Failed to load user profile", { autoClose: 3000 });
      navigate("/admin/users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  if (loading) return <p className="pp-loading-text">Loading user profile...</p>;

  return (
    <div className="pp-wrapper">
      <ToastContainer />
      <button className="pp-back-btn" onClick={() => navigate("/admin/users")}>
        ← Back
      </button>
      <div className="pp-header">
        <h1 className="pp-title">{user?.name || "Unnamed User"}'s Profile</h1>
      </div>
      <div className="pp-card">
        <div className="pp-image-section">
          <img
            src={user?.profileImage || "https://via.placeholder.com/150"}
            alt={user?.name || "Profile"}
            className="pp-image"
          />
        </div>

        <div className="pp-info">
          <div className="pp-field">
            <label><FaIdBadge /> Name:</label>
            <span>{user?.name || "N/A"}</span>
          </div>

          <div className="pp-field">
            <label><FaUser /> Username:</label>
            <span>{user?.username || "No username"}</span>
          </div>

          <div className="pp-field">
            <label><FaEnvelope /> Email:</label>
            <span>{user?.email || "No email"}</span>
          </div>

          <div className="pp-field">
            <label><FaUser /> Bio:</label>
            <span>{user?.bio || "No bio added yet"}</span>
          </div>

          <div className="pp-field">
            <label><FaCalendarAlt /> Joined:</label>
            <span>
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "Unknown"}
            </span>
          </div>
        </div>
      </div>

      <footer className="pp-footer">
        Blog Breeze © 2025 — All rights reserved
      </footer>
    </div>
  );
};

export default AdminProfileViewPage;
