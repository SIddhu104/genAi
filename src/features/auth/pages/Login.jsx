import React, { useState } from "react";
import "../auth.form.scss";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";
import { resendVerificationEmailfunc } from "../services/auth.api.js";
import { FiArrowRight, FiCheckCircle, FiLock, FiMail, FiTarget, FiZap } from "react-icons/fi";

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [resending, setResending] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setError("");
    try { await handleLogin({ email: email.trim(), password }); navigate("/", { replace: true }); }
    catch (err) { setError(err.response?.data?.message || err.message || "Unable to log in. Please try again."); }
  };
  const handleResendVerification = async () => {
    setError("");
    setNotice("");
    setResending(true);
    try {
      const data = await resendVerificationEmailfunc(email.trim());
      setNotice(data.message || "If the account is unverified, a new verification email will be sent.");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not request a verification email.");
    } finally {
      setResending(false);
    }
  };
  if (loading) return <main className="auth-page"><Loading /></main>;
  return (
    <main className="auth-page auth-page-modern">
      <div className="auth-layout">
        <aside className="auth-hero">
          <div className="auth-brand">
            <span className="auth-brand-mark">IS</span>
            <span>Interview<span>Studio</span></span>
          </div>
          <div className="auth-hero-copy">
            <p className="auth-eyebrow">YOUR CAREER, REIMAGINED</p>
            <h2>Show up ready for what’s next.</h2>
            <p>Turn your experience into clear, confident interview answers.</p>
          </div>
          <ul className="auth-benefits">
            <li><FiCheckCircle aria-hidden="true" /> Practice tailored to your experience</li>
            <li><FiTarget aria-hidden="true" /> Build confidence at your own pace</li>
            <li><FiZap aria-hidden="true" /> Get useful feedback after every session</li>
          </ul>
          <div className="auth-hero-note">
            <span><FiTarget aria-hidden="true" /></span>
            <div><strong>Practice with purpose</strong><small>Make every preparation session count.</small></div>
          </div>
        </aside>
        <section className="auth-panel">
          <div className="auth-heading">
            <p className="auth-eyebrow">WELCOME BACK</p>
            <h1>Sign in to your account</h1>
            <p>Continue your personalized interview preparation.</p>
          </div>
          {notice && <p className="auth-notice" role="status">{notice}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="email"><FiMail aria-hidden="true" /> Email address</label>
              <input required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} type="email" name="email" id="email" placeholder="you@example.com" />
            </div>
            <div className="input-group">
              <label htmlFor="password"><FiLock aria-hidden="true" /> Password</label>
              <input required minLength={8} autoComplete="current-password" onChange={e => setPassword(e.target.value)} type="password" name="password" id="password" placeholder="Enter your password" />
            </div>
            <button disabled={loading} className="button primary-button auth-primary-button">
              <span>Sign in</span><FiArrowRight aria-hidden="true" />
            </button>
          </form>
          <div className="auth-utility-links">
            <Link to="/forgot-password">Forgot password?</Link>
            <button
              type="button"
              className="resend-verification-button"
              disabled={!email.trim() || resending}
              onClick={handleResendVerification}
            >
              {resending ? "Requesting email…" : "Resend verification email"}
            </button>
          </div>
          <p className="auth-footer">New to Interview Studio? <Link to="/register">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
};
export default Login;
