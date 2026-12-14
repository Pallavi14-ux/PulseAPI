import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import {
  Activity,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";

const Login = () => {
  const navigate = useNavigate();

  const { login, user, loading } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(
        form.email.trim(),
        form.password
      );

      navigate("/dashboard", { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to sign in. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-container">

      <div className="auth-banner">
        <div className="auth-brand">
          <Activity size={34} />
          <span>PulseAPI</span>
        </div>

        <div className="auth-banner-content">
          <Activity
            size={150}
            strokeWidth={1}
            className="pulse-illustration"
          />

          <h1>Stay ahead of downtime.</h1>

          <p>
            Monitor your APIs, track performance
            and identify issues before they
            become problems.
          </p>
        </div>

        <p className="auth-footer">
          Reliable monitoring. Better performance.
        </p>
      </div>

      <div className="auth-form-section">

        <div className="auth-form-wrapper">

          <div className="mobile-brand">
            <Activity />
            PulseAPI
          </div>

          <h2>Welcome back</h2>

          <p className="auth-subtitle">
            Sign in to your monitoring dashboard.
          </p>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label htmlFor="email">
                Email address
              </label>

              <div className="input-wrapper">
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">
                Password
              </label>

              <div className="input-wrapper">
                <Lock size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-button"
              disabled={submitting || loading}
            >
              {submitting ? "Signing in..." : "Sign in"}

              {!submitting && <ArrowRight size={18} />}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">
              Create account
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;