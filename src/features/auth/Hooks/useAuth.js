import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context.jsx";
import { loginfunc, registerfunc, logoutfunc, getMefunc } from "../services/auth.api.js";
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  const { user, setUser, loading, setLoading } = context;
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
  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      try { if (localStorage.getItem("token")) { const data = await getMefunc(); if (active && data?.user) setUser(data.user); } }
      catch { if (active) { localStorage.removeItem("token"); setUser(null); } }
      finally { if (active) setLoading(false); }
    };
    loadUser();
    return () => { active = false; };
  }, [setLoading, setUser]);
  return { user, loading, handleLogin, handleRegister, handleLogout };
};
