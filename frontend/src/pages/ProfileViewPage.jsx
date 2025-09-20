import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/ProfileViewPage.css";
import { useParams, useNavigate } from "react-router-dom";
import { FaUser, FaCalendarAlt, FaEnvelope, FaIdBadge } from "react-icons/fa";

const ProfileViewPage = () => {
  const { idOrUsername } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `http://localhost:5000/api/users/${idOrUsername}`,
        { withCredentials: true }
      );
      setUser(data);
    } catch (err) {
      console.error("Profile fetch error:", err);
      toast.error("Failed to load user profile", { autoClose: 3000 });
      navigate("/blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, [idOrUsername]);

  if (loading) return <p className="pp-loading-text">Loading profile...</p>;

  return (
  <div className="pp-wrapper">
    <ToastContainer />

    <button className="pp-back-btn" onClick={() => navigate(-1)}>
      ← Back
    </button>
    <div className="pp-header">
      <h1 className="pp-title">{user.name}'s Profile</h1>
    </div>

    <div className="pp-card">
      <div className="pp-image-section">
        <img
          src={user?.profileImage || "https://via.placeholder.com/150"}
          alt="Profile"
          className="pp-image"
        />
      </div>

      <div className="pp-info">
        <div className="pp-field">
          <label><FaIdBadge /> Name:</label>
          <span>{user.name}</span>
        </div>

        <div className="pp-field">
          <label><FaUser /> Username:</label>
          <span>{user.username || "No username"}</span>
        </div>

        <div className="pp-field">
          <label><FaEnvelope /> Email:</label>
          <span>{user.email}</span>
        </div>

        <div className="pp-field">
          <label><FaUser /> Bio:</label>
          <span>{user.bio || "No bio added yet"}</span>
        </div>

        <div className="pp-field">
          <label><FaCalendarAlt /> Joined:</label>
          <span>{new Date(user.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
    <footer className="pp-footer">
      Blog Breeze © 2025 — All rights reserved
    </footer>
  </div>
);

};

export default ProfileViewPage;
