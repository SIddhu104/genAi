import { Navigate } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";

export default function AdminProtected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <main className="admin-loading" aria-live="polite">Checking administrator access…</main>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
