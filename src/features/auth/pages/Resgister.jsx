import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";
import "../auth.form.scss";
import { FiArrowRight, FiCheckCircle, FiLock, FiMail, FiTarget, FiUser, FiZap } from "react-icons/fi";
const Resgister = () => {
  const navigate = useNavigate();
  const [username,setUsername] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const {loading,handleRegister} = useAuth();
  const handleSubmit = async e => {
    e.preventDefault(); setError("");
    try {
      const data = await handleRegister({ username: username.trim(), email: email.trim().toLowerCase(), password });
      navigate("/login", { replace:true, state:{ notice:data.message || "Registration complete. Please check your email to verify your account." } });
    } catch(err) { setError(err.response?.data?.message || err.message || "Registration failed."); }
  };
  if(loading) return <main className="auth-page"><Loading/></main>;
  return (
    <main className="auth-page auth-page-modern">
      <div className="auth-layout">
        <aside className="auth-hero">
          <div className="auth-brand">
            <span className="auth-brand-mark">IS</span>
            <span>Interview<span>Studio</span></span>
          </div>
          <div className="auth-hero-copy">
            <p className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
            <h2>Build confidence before the big day.</h2>
            <p>Practice with questions shaped around your skills and career goals.</p>
          </div>
          <ul className="auth-benefits">
            <li><FiCheckCircle aria-hidden="true" /> Personalized interview practice</li>
            <li><FiTarget aria-hidden="true" /> A clear view of your strengths</li>
            <li><FiZap aria-hidden="true" /> Actionable feedback to keep improving</li>
          </ul>
          <div className="auth-hero-note">
            <span><FiTarget aria-hidden="true" /></span>
            <div><strong>Make progress every day</strong><small>Your next opportunity starts with practice.</small></div>
          </div>
        </aside>
        <section className="auth-panel">
          <div className="auth-heading">
            <p className="auth-eyebrow">GET STARTED</p>
            <h1>Create your account</h1>
            <p>Set up your profile and start preparing for your next opportunity.</p>
          </div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="username"><FiUser aria-hidden="true" /> Username</label>
              <input required minLength={2} maxLength={40} autoComplete="username" onChange={e => setUsername(e.target.value)} type="text" name="username" id="username" placeholder="Choose a username" />
            </div>
            <div className="input-group">
              <label htmlFor="email"><FiMail aria-hidden="true" /> Email address</label>
              <input required autoComplete="email" onChange={e => setEmail(e.target.value)} type="email" name="email" id="email" placeholder="you@example.com" />
            </div>
            <div className="input-group">
              <label htmlFor="password"><FiLock aria-hidden="true" /> Password</label>
              <input required minLength={8} autoComplete="new-password" onChange={e => setPassword(e.target.value)} type="password" name="password" id="password" placeholder="At least 8 characters" />
            </div>
            <button disabled={loading} className="button primary-button auth-primary-button">
              <span>Create account</span><FiArrowRight aria-hidden="true" />
            </button>
          </form>
          <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
        </section>
      </div>
    </main>
  );
};
export default Resgister;
