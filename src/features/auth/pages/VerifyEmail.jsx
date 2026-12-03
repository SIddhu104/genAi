import React,{useEffect,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {verifyEmailfunc} from "../services/auth.api.js";
import "../auth.form.scss";
export default function VerifyEmail(){
 const [params]=useSearchParams();
 const token = params.get("token");
 const [result,setResult]=useState({status:"Verifying your email...",ok:false});
 useEffect(()=>{if(!token)return;let active=true;
 verifyEmailfunc(token).then(data=>{if(active)setResult({ok:true,status:data.message||"Email verified. You can log in."});}).catch(err=>{if(active)setResult({ok:false,status:err.response?.data?.message||"Verification failed. The link may have expired."});});
 return()=>{active=false;};
 },[token]);
 const status = token ? result.status : "Verification token is missing.";
 return <main className="auth-page"><div className="form-container"><h1>Email verification</h1><p role="status" style={{color:result.ok?"green":"crimson"}}>{status}</p>{result.ok&&<Link to="/login">Go to login</Link>}</div></main>;
}
