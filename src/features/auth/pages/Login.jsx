import React, { useState } from "react";
import "../auth.form.scss";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";
import { resendVerificationEmailfunc } from "../services/auth.api.js";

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
    try { await handleLogin({ identifier: email.trim(), password }); navigate("/", { replace: true }); }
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
  return <main className="auth-page"><div className="form-container">
    <h1>Login</h1>
    {notice && <p role="status" style={{color:"green"}}>{notice}</p>}
    {error && <p role="alert" style={{color:"crimson"}}>{error}</p>}
    <form onSubmit={handleSubmit}>
      <div className="input-group"><label htmlFor="email">Username or email</label><input required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} type="text" name="identifier" id="email" placeholder="Enter username or email" /></div>
      <div className="input-group"><label htmlFor="password">Password :</label><input required minLength={8} autoComplete="current-password" onChange={e=>setPassword(e.target.value)} type="password" name="password" id="password" placeholder="enter the password" /></div>
      <button disabled={loading} className="button primary-button">Login</button>
    </form>
    <p><Link to="/forgot-password">Forgot your password?</Link></p>
    <button
      type="button"
      className="resend-verification-button"
      disabled={!email.trim() || !email.includes("@") || resending}
      onClick={handleResendVerification}
    >
      {resending ? "Requesting email…" : "Resend verification email"}
    </button>
    <p>Don't have an account? <Link to="/register">Create an account</Link></p>
  </div></main>;
};
export default Login;
