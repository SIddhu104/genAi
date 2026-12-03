import { createContext, useEffect, useState } from "react";
import { getMefunc } from "./services/auth.api.js";
const AuthContext = createContext()

const  AuthProvider = ({children}) =>{
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")))

  useEffect(() => {
    let active = true;
    if (!localStorage.getItem("token")) return () => { active = false; };

    getMefunc()
      .then(data => {
        if (active && data?.user) setUser(data.user);
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem("token");
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  return(
    <AuthContext.Provider value={{user,setUser,loading,setLoading}}>
        {children}
    </AuthContext.Provider>
  )
}

export {AuthContext,AuthProvider}