import React,{useEffect,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {verifyEmailfunc} from "../services/auth.api.js";
import "../auth.form.scss";
export default function VerifyEmail(){
 const [params]=useSearchParams(); const [status,setStatus]=useState("Verifying your email...");
 const [ok,setOk]=useState(false);
 useEffect(()=>{let active=true; const token=params.get("token"); if(!token){setStatus("Verification token is missing.");return;}
 verifyEmailfunc(token).then(data=>{if(active){setOk(true);setStatus(data.message||"Email verified. You can log in.");}}).catch(err=>{if(active)setStatus(err.response?.data?.message||"Verification failed. The link may have expired.");});
 return()=>{active=false;};
 },[params]);
 return <main><div className="form-container"><h1>Email verification</h1><p role="status" style={{color:ok?"green":"crimson"}}>{status}</p>{ok&&<Link to="/login">Go to login</Link>}</div></main>;
}
