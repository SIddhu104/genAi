import {  createContext,useState } from "react";
import { getMefunc } from "./services/auth.api.js";
const AuthContext = createContext()

const  AuthProvider = ({children}) =>{

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)



  return(
    <AuthContext.Provider value={{user,setUser,loading,setLoading}}>
        {children}
    </AuthContext.Provider>
  )
}

export {AuthContext,AuthProvider}