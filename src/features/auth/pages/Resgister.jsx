import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";
import "../auth.form.scss";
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
  return <main className="auth-page"><div className="form-container"><h1>Register</h1>
    {error && <p role="alert" style={{color:"crimson"}}>{error}</p>}
    <form onSubmit={handleSubmit}>
      <div className="input-group"><label htmlFor="username">Username :</label><input required minLength={2} maxLength={40} autoComplete="username" onChange={e=>setUsername(e.target.value)} type="text" name="username" id="username" placeholder="enter the username"/></div>
      <div className="input-group"><label htmlFor="email">Email :</label><input required autoComplete="email" onChange={e=>setEmail(e.target.value)} type="email" name="email" id="email" placeholder="enter the email"/></div>
      <div className="input-group"><label htmlFor="password">Password :</label><input required minLength={8} autoComplete="new-password" onChange={e=>setPassword(e.target.value)} type="password" name="password" id="password" placeholder="Minimum 8 characters"/></div>
      <button disabled={loading} className="button primary-button">Create account</button>
    </form><p>Already have an account? <Link to="/login">Sign in</Link></p>
  </div></main>;
};
export default Resgister;
