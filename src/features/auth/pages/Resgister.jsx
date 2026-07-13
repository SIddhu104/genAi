import React,{useState} from "react";
import {useNavigate,Link} from 'react-router-dom'
import Login from "./Login";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";

const Resgister = () => {

  const navigate =useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const{user,loading,handleRegister}=useAuth()

  const handleSUbmit = async(e) => {
    e.preventDefault();
    await handleRegister({username,email,password})
    navigate('/')
  };

    if(loading){
    return(<main><Loading/></main>)
  }



  return (
    <>
      <main>
        <div className="form-container">
          <h1> Register </h1>

          <form onSubmit={handleSUbmit}>

            <div className="input-group">
              <label htmlFor="username">Username :</label>
              <input
                onChange={(e)=>{
                  setUsername(e.target.value)
                }}
                type="text"
                name="username"
                id="username"
                placeholder="enter the username"
              />
            </div>

            <div className="input-group">
              <label htmlFor="email">Email :</label>
              <input
              onChange={(e)=>{
                setEmail(e.target.value)
              }}
                type="email"
                name="email"
                id="email"
                placeholder="enter the email"
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password :</label>
              <input
                onChange={(e)=>{
                  setPassword(e.target.value)
                }}
                type="password"
                name="password"
                id="password"
                placeholder="enter the password"
              />
            </div>

            <button className="button primary-button">Register</button>
          </form>

          <p>Already have a account? <Link to={'/login'}>Login</Link></p>
        </div>
      </main>
    </>
  );
};

export default Resgister;
