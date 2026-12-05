import { createContext, useEffect, useState } from "react";
import { getMefunc } from "./services/auth.api.js";
const AuthContext = createContext()

const  AuthProvider = ({children}) =>{
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")))

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const synchronizeSession = async (token, showLoading = false) => {
      const currentRequestId = ++requestId;
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      if (showLoading) {
        setUser(null);
        setLoading(true);
      }

      try {
        const data = await getMefunc();
        if (!data?.user) throw new Error("Session response did not include a user.");
        if (active && currentRequestId === requestId && localStorage.getItem("token") === token && data?.user) {
          setUser(data.user);
        }
      } catch (error) {
        if (
          active
          && currentRequestId === requestId
          && localStorage.getItem("token") === token
          && [401, 403, 404].includes(error.response?.status)
        ) {
          localStorage.removeItem("token");
          setUser(null);
        }
      } finally {
        if (active && currentRequestId === requestId && localStorage.getItem("token") === token) {
          setLoading(false);
        }
      }
    };

    const synchronizeCurrentSession = (showLoading = false) => {
      synchronizeSession(localStorage.getItem("token"), showLoading);
    };
    const handleStorageChange = event => {
      if (event.key === "token" || event.key === null) synchronizeCurrentSession(true);
    };
    const handleWindowFocus = () => synchronizeCurrentSession();

    synchronizeCurrentSession(Boolean(localStorage.getItem("token")));
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      active = false;
      requestId += 1;
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, []);

  return(
    <AuthContext.Provider value={{user,setUser,loading,setLoading}}>
        {children}
    </AuthContext.Provider>
  )
}

export {AuthContext,AuthProvider}