import React from "react";
import { Link } from "react-router-dom";
import "../styles/HomePage.css";

const HomePage = () => {
  return (
    <div className="home-container">
     
      <main className="hero">
        <h1 className="hero-title">Welcome to BlogBreeze!</h1>
        <p className="hero-subtitle">
          Start by registering or logging in to share your blogs 🚀
        </p>

        <div className="cta-buttons">
          <Link to="/register" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-outline">Login</Link>
        </div>
      </main>
    </div>
  );
};

export default HomePage;
