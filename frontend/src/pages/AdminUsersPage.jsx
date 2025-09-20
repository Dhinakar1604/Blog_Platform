import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEye, FaBan, FaTrash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "../styles/AdminUsersPage.css";

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("http://localhost:5000/api/admin/users", {
        withCredentials: true,
      });
      setUsers(data.users || []);
    } catch (err) {
      console.error("Error fetching users:", err);
      toast.error("Failed to fetch users", { autoClose: 3000 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBlockToggle = async (userId, isBlocked) => {
    try {
      const endpoint = isBlocked
        ? `http://localhost:5000/api/admin/unblock/${userId}`
        : `http://localhost:5000/api/admin/block/${userId}`;
      await axios.put(endpoint, {}, { withCredentials: true });
      toast.success(`User ${isBlocked ? "unblocked" : "blocked"} successfully`, { autoClose: 3000 });
      setUsers(users.map(u => (u._id === userId ? { ...u, blocked: !isBlocked } : u)));
    } catch (err) {
      console.error("Block/unblock error:", err);
      toast.error("Operation failed", { autoClose: 3000 });
    }
  };

  const confirmDelete = (userId) => {
    setSelectedUserId(userId);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedUserId) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${selectedUserId}`, {
        withCredentials: true,
      });
      toast.success("User deleted permanently", { autoClose: 3000 });
      setUsers(users.filter(u => u._id !== selectedUserId));
    } catch (err) {
      console.error("Delete user error:", err);
      toast.error("Failed to delete user", { autoClose: 3000 });
    } finally {
      setShowDeleteModal(false);
      setSelectedUserId(null);
    }
  };

  const handleViewProfile = (userId) => {
    navigate(`/admin/user/${userId}`);
  };

  if (loading) return <p className="admin-users-loading-text">Loading users...</p>;

  return (
    <div className="admin-users-layout">
      <ToastContainer />

      <header className="admin-users-header">
          <button
    className="admin-users-back-btn"
    onClick={() => navigate("/admin")}
  >
    ← Back
  </button>
        <h1>Manage Users</h1>
      </header>

      <section className="admin-users-table-section">
        <table className="admin-users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map(user => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.blocked ? "Blocked" : "Active"}</td>
                  <td className="admin-users-actions">
                    <button
                      className="admin-users-btn admin-users-btn-view"
                      onClick={() => handleViewProfile(user._id)}
                    >
                      <FaEye /> View
                    </button>

                    <button
                      className="admin-users-btn admin-users-btn-block"
                      onClick={() => handleBlockToggle(user._id, user.blocked)}
                      style={{ backgroundColor: user.blocked ? "#16a34a" : "#f59e0b", color: "#fff" }}
                    >
                      <FaBan /> {user.blocked ? "Unblock" : "Block"}
                    </button>

                    <button
                      className="admin-users-btn admin-users-btn-delete"
                      onClick={() => confirmDelete(user._id)}
                    >
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="admin-users-no-data">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {showDeleteModal && (
        <div className="admin-users-modal-overlay">
          <div className="admin-users-modal">
            <h3>Are you sure you want to delete this user?</h3>
            <div className="admin-users-modal-actions">
              <button
                className="admin-users-btn admin-users-btn-delete"
                onClick={handleDelete}
              >
                Yes, Delete
              </button>
              <button
                className="admin-users-btn admin-users-btn-cancel"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
