import { useContext,useEffect } from "react";
import { AuthContext } from "../auth.context.jsx";
import { loginfunc,registerfunc,logoutfunc,getMefunc } from "../services/auth.api.js";


export const useAuth = ()=>{
    const context =useContext(AuthContext)
    const{user,setUser,loading,setLoading} =context
  
    const handleLogin=async({email,password})=>{
  
        setLoading(true)
        try{
            const data =await loginfunc({email,password})
            if (data?.token) {
                localStorage.setItem('token', data.token)
            }
            if (data?.user) {
                setUser(data.user)
            }

        } catch(e){
            console.log(e)
        }finally{   
            setLoading(false)
        }
    }

    const handleRegister=async({username,email,password})=>{
        setLoading(true)
        try{
            const data =await registerfunc({username,email,password})
            if (data?.token) {
                localStorage.setItem('token', data.token)
            }
            if (data?.user) {
                setUser(data.user)
            }
        }catch(e){
            console.log(e)
        }finally{   
            setLoading(false)
        }
    }

    const handleLogout=async()=>{

        setLoading(true)
        try{
            const data=await logoutfunc()
            localStorage.removeItem('token')
            setUser(null)
        }catch(e){
            console.log(e)
        }finally{   
            setLoading(false)
        }
    }

     useEffect(() => {
  const getAndSetUser = async () => {
    try {
      const data = await getMefunc()

      if (data?.user) {
        setUser(data.user)
      }
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  getAndSetUser()
}, [])

    return {user,loading,handleLogin,handleRegister,handleLogout}
} 