import React,{useState} from "react";
import "../auth.form.scss";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Hooks/useAuth.js";
import Loading from "../components/Loading.jsx";

const Login = () => {

  const {loading,handleLogin} =useAuth()

  const navigate= useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async(e) => {
    e.preventDefault();
    await handleLogin({email,password})
    navigate('/')
  };  

  if(loading){
    return(<main><Loading/></main>)
  }

  return (
  <>  
    <main>
        <div className="form-container">
          <h1> Login</h1>

          <form onSubmit={handleSubmit}>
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

            <button className="button primary-button">Login</button>
          </form>
          <p>
            Don't have a account? <Link to={"/register"}>Register</Link>
          </p>
        </div>
      </main>
    </>
  );
};

export default Login;
