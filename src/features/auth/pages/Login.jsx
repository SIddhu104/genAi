import React, { useState } from "react";
import "../auth.form.scss";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";
import axios from "axios";

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const handleSubmit = async (e) => {
    e.preventDefault(); setError("");
    try { await handleLogin({ email: email.trim(), password }); navigate("/", { replace: true }); }
    catch (err) { setError(err.response?.data?.message || err.message || "Unable to log in. Please try again."); }
  };
  if (loading) return <main className="auth-page"><Loading /></main>;
  return <main className="auth-page"><div className="form-container">
    <h1>Login</h1>
    {notice && <p role="status" style={{color:"green"}}>{notice}</p>}
    {error && <p role="alert" style={{color:"crimson"}}>{error}</p>}
    <form onSubmit={handleSubmit}>
      <div className="input-group"><label htmlFor="email">Email :</label><input required autoComplete="email" onChange={e=>setEmail(e.target.value)} type="email" name="email" id="email" placeholder="enter the email" /></div>
      <div className="input-group"><label htmlFor="password">Password :</label><input required minLength={8} autoComplete="current-password" onChange={e=>setPassword(e.target.value)} type="password" name="password" id="password" placeholder="enter the password" /></div>
      <button disabled={loading} className="button primary-button">Login</button>
    </form>
    <p>Don't have an account? <Link to="/register">Register</Link></p>
  </div></main>;
};
export default Login;
