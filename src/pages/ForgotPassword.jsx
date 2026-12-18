
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/ForgotPassword.css";

const API_URL = "http://localhost:3000";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [user, setUser] = useState(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);

  // Check registered email
  const handleEmailSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/users?email=${encodeURIComponent(email)}`
      );

      if (!response.ok) {
        throw new Error("Unable to check email.");
      }

      const users = await response.json();

      if (users.length === 0) {
        setError("Email address not found.");
        return;
      }

      setUser(users[0]);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Update password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/users/${user.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password: newPassword,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Password update failed.");
      }

      setSuccess("Password updated successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError("Unable to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="forgot-page">
        <div className="forgot-card">

          <div className="forgot-logo">S</div>

          <p className="forgot-welcome">SOLESTREET ACCOUNT</p>

          <h2>Forgot Password?</h2>

          <p className="forgot-subtitle">
            {user
              ? "Create a new password for your account."
              : "Enter your registered email address."}
          </p>

          {!user ? (
            <form onSubmit={handleEmailSubmit}>
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              {error && (
                <p className="forgot-error">{error}</p>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Checking..." : "Continue"}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit}>
              <p className="forgot-registered-email">
                Account: {user.email}
              </p>

              <label>New Password</label>

              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              <label>Confirm Password</label>

              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              {error && (
                <p className="forgot-error">{error}</p>
              )}

              {success && (
                <p className="forgot-success">{success}</p>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </form>
          )}

          <div className="forgot-back">
            <Link to="/login">Back to Login</Link>
          </div>

        </div>
      </div>

      <Footer />
    </>
  );
}

export default ForgotPassword;
