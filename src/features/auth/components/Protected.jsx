import React from 'react'
import { useAuth } from '../Hooks/useAuth.js'
import { useNavigate,Navigate } from 'react-router-dom'

const Protected = ({children}) => {
    const {loading,handleRegister,user} =useAuth()

    const navigation = useNavigate()
    if(loading){
        return (<main><h1>Loading....................</h1></main>)
    }

    if(!user){
        return <Navigate to='/login'/>
    }

  return children
}

export default Protected
