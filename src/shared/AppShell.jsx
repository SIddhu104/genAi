import { useState } from "react";
import { FiBriefcase, FiCreditCard, FiFileText, FiHome, FiLogOut, FiMessageCircle, FiMic, FiShield, FiUser } from "react-icons/fi";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/Hooks/useAuth.js";
import "./app-shell.scss";

const navigation = [
  { to: "/", label: "Home", icon: FiHome, end: true },
  { to: "/interview-plan", label: "Interview plan", icon: FiBriefcase },
  { to: "/mock-interview", label: "Mock interview", icon: FiMic },
  { to: "/resume-builder", label: "AI Resume Builder", icon: FiFileText },
  { to: "/contact", label: "Contact", icon: FiMessageCircle },
];

export default function AppShell() {
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  const signOut = async () => {
    setLogoutError("");
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.response?.data?.message || "Could not log out. Please try again.");
    }
  };

  return (
    <div className="app-shell">
      <header className="app-shell-header">
        <Link to="/" className="app-shell-brand" aria-label="Interview Studio home">
          <span className="app-shell-mark">IS</span>
          <span>Interview<span>Studio</span></span>
        </Link>
        <nav className="app-shell-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "active" : ""}>
              <Icon aria-hidden="true" /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="app-shell-account">
          <span className="app-shell-credits" aria-label={`${user?.credits ?? 0} credits`}>
            <FiCreditCard aria-hidden="true" /><span>{user?.credits ?? 0} credits</span>
          </span>
          {user?.role === "admin" && (
            <NavLink to="/admin" className={({ isActive }) => `app-shell-admin${isActive ? " active" : ""}`}>
              <FiShield aria-hidden="true" /><span>Admin</span>
            </NavLink>
          )}
          <NavLink to="/profile" aria-label="Profile" title="Profile" className={({ isActive }) => `app-shell-profile${isActive ? " active" : ""}`}>
            <FiUser aria-hidden="true" /><span className="app-shell-profile-label">Profile</span>
          </NavLink>
          <button type="button" className="app-shell-logout" onClick={signOut} aria-label="Log out" title="Log out">
            <FiLogOut aria-hidden="true" /><span>Log out</span>
          </button>
        </div>
      </header>
      {logoutError && <p className="app-shell-error" role="alert">{logoutError}</p>}
      <Outlet />
    </div>
  );
}
