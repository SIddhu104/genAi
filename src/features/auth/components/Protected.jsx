import React from 'react'
import { useAuth } from '../Hooks/useAuth.js'
import { Navigate } from 'react-router-dom'

const Protected = ({children}) => {
    const {loading,user} = useAuth()

    if(loading){
        return <main aria-live="polite"><h1>Checking your session…</h1></main>
    }

    if(!user){
        return <Navigate to="/login" replace />
    }

  return children
}

export default Protected
