import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock } from "react-icons/fa";
import "../styles/LoginPage.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [forgotEmail, setForgotEmail] = useState(""); 
  const [loading, setLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleForgotChange = (e) => setForgotEmail(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Logged in successfully!", {
          position: "top-right",
          autoClose: 3000,
          style: { background: "white", color: "black" },
        });

        setTimeout(() => {
          localStorage.setItem("user", JSON.stringify(data.user));
          if (data.user.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/blogs");
          }
        }, 2500);
      } else {
        toast.error(data.message || "Login failed", {
          position: "top-right",
          autoClose: 3000,
          style: { background: "white", color: "red" },
        });
      }
    } catch (err) {
      console.error("Login Error:", err);
      toast.error("Server error during login.", {
        position: "top-right",
        autoClose: 3000,
        style: { background: "white", color: "red" },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Reset link sent to your email.", {
          position: "top-right",
          autoClose: 3000,
          style: { background: "white", color: "black" },
        });
        setShowForgot(false);
        setForgotEmail("");
      } else {
        toast.error(data.message || "Failed to send reset link.", {
          position: "top-right",
          autoClose: 3000,
          style: { background: "white", color: "red" },
        });
      }
    } catch (err) {
      console.error("Forgot Password Error:", err);
      toast.error("Server error during password reset.", {
        position: "top-right",
        autoClose: 3000,
        style: { background: "white", color: "red" },
      });
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="login-container">
      <ToastContainer position="top-right" autoClose={3000} />
      <header className="branding-title">✨BlogBreeze</header>

      <div className="login-box">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <FaEnvelope className="icon" />
            <input
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <FaLock className="icon" />
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p
          className="forgot-text"
          style={{ cursor: "pointer", color: "#007bff" }}
          onClick={() => setShowForgot(true)}
        >
          Forgot Password?
        </p>

        <p className="switch-text">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
      {showForgot && (
        <div className="forgot-modal">
          <div className="forgot-content">
            <h3>Reset Password</h3>
            <form onSubmit={handleForgotPassword}>
              <div className="input-group">
                <FaEnvelope className="icon" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={forgotEmail}
                  onChange={handleForgotChange}
                  required
                />
              </div>
              <button type="submit" disabled={forgotLoading}>
                {forgotLoading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
            <button
              className="close-btn"
              onClick={() => setShowForgot(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
