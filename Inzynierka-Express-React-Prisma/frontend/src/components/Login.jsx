import React from 'react';
import './css/Login.css';
import { Link } from 'react-router-dom';
import { useRef, useState, useEffect } from 'react';
const Login = () => {
  const userRef = useRef(); //ustawienie focusu na konkretne pole formularza np zaczynamy wypelniac od login (niepelnosprawni)
  const errRef = useRef();
  const [name,setName] = useState('');
  const [pwd,setPwd] = useState('');
  const [errMsg,setErrMsg] = useState('');
  const [success,setSuccess] = useState(false); //zamienic potem na navigate do strony po zalogowaniu

useEffect(( )=>{
  useRef.current.focus();
},[])
useEffect(( )=>{
  setErrMsg('') ;//przy zmianie usuwa błędne komunikaty,
},[user,pwd])
const handleSubmit = async (e) =>{
  e.preventDefault();
}


  return (
    <div className="login-container">
      <section>
        <p>{errMsg}</p>
      </section>
      <div className="login-form">
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
          <label htmlFor="login">Email or Login</label>
          <input 
            type="login" 
            id="email" 
            name="login" 
            ref = {useRef}
            onChange={(e)=> setName(e.target.value)} 
            value={name} 
            required 
          />
          
          <label htmlFor="password">Password</label>
          <input 
          type="password" 
          id="password" 
          name="password" 
          ref = {useRef}
          onChange={(e)=> setPwd(e.target.value)} 
          value={pwd} 
          required />
          
          <button type="submit">Login</button>
        </form>
        <p className="register-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
