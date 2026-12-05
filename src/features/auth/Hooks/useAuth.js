import { useCallback, useContext } from "react";
import { AuthContext } from "../auth.context.jsx";
import { loginfunc, registerfunc, logoutfunc } from "../services/auth.api.js";
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  const { user, setUser, loading, setLoading } = context;
  const updateCredits = useCallback(credits => {
    if (!Number.isFinite(credits) || credits < 0) return;
    setUser(current => current ? { ...current, credits } : current);
  }, [setUser]);
  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      const data = await loginfunc({ email, password });
      if (!data?.token || !data?.user) throw new Error("Login response is incomplete.");
      localStorage.setItem("token", data.token); setUser(data.user); return data;
    } catch (error) { setUser(null); localStorage.removeItem("token"); throw error; }
    finally { setLoading(false); }
  };
  const handleRegister = async ({ username, email, password }) => {
    setLoading(true);
    try { return await registerfunc({ username, email, password }); }
    finally { setLoading(false); }
  };
  const handleLogout = async () => {
    setLoading(true);
    try { await logoutfunc(); }
    finally { localStorage.removeItem("token"); setUser(null); setLoading(false); }
  };
  return { user, loading, handleLogin, handleRegister, handleLogout, updateCredits };
};
