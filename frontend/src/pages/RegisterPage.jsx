import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, BookOpen, CheckCircle2, Library, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export function RegisterPage() {
  const { isAuthenticated, register, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register(trimmedUsername, password);
      await login(trimmedUsername, password);
      toast.success("Account created! Welcome to Athenaeum.");
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero-brand">
          <div
            className="brand-mark brand-mark-lg"
            style={{ background: "rgba(255, 255, 255, 0.14)", border: "1px solid rgba(255,255,255,0.22)" }}
          >
            <Library size={26} />
          </div>
          <div>
            <div className="brand-title" style={{ color: "#fff", fontSize: "1.4rem" }}>
              Athenaeum
            </div>
            <div className="brand-subtitle" style={{ color: "rgba(255,255,255,0.65)" }}>
              Library Management System
            </div>
          </div>
        </div>

        <div className="auth-hero-content">
          <h1 className="auth-hero-title">Join the library in seconds.</h1>
          <p className="auth-hero-text">
            Create your free member account to browse the catalog, borrow books, and keep track of
            your reading history from any device.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <BookOpen size={18} color="#fbbf24" />
              <span>Full access to the searchable book collection</span>
            </div>
            <div className="auth-feature">
              <CheckCircle2 size={18} color="#fbbf24" />
              <span>One-click borrow and return management</span>
            </div>
            <div className="auth-feature">
              <ShieldCheck size={18} color="#fbbf24" />
              <span>Secure token-based authentication</span>
            </div>
          </div>
        </div>

        <div className="auth-hero-footer">
          Powered by React &middot; Django REST Framework &middot; Supabase PostgreSQL
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <h2 className="auth-card-title">Create account</h2>
          <p className="auth-card-subtitle">Start borrowing books with a new reader account.</p>

          <form className="form-stack" onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-danger" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="reg-username" className="form-label">
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                className="form-input"
                placeholder="Choose a username (min. 3 chars)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                minLength={3}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                className="form-input"
                placeholder="Create a password (min. 4 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={4}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm" className="form-label">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type="password"
                className="form-input"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={4}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-footer-text">
            Already have an account?{" "}
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
