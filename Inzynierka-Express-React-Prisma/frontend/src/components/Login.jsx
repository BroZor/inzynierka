import React, { useRef, useState, useEffect } from 'react';
import './css/Login.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.jsx';
import axios from '../api/axios.jsx';

const Login = () => {

  const { setAuth } = useAuth(); //auth na globalny stan

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const userRef = useRef(); //ustawienie focusu na konkretne pole formularza np zaczynamy wypelniac od login (niepelnosprawni)
  const errRef = useRef();

  const [user, setUser] = useState('');
  const [pwd, setPwd] = useState('');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    userRef.current.focus();
  }, []);

  useEffect(() => {
    setErrMsg(''); //przy zmianie usuwa błędne komunikaty,
  }, [user, pwd]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const response = await axios.post('/login', 
            JSON.stringify({ user, pwd }), 
            {
                headers: { 'Content-Type': 'application/json' },
                withCredentials: true
            }
        );
        
        console.log(JSON.stringify(response?.data));
        const accessToken = response?.data?.accessToken;
        const roles = response?.data?.roles;
        
        setAuth({ user, pwd, accessToken });
        setUser('');
        setPwd('');
        navigate(from, { replace: true });
    } catch (err) {
        if (!err?.response) {
            setErrMsg('No server response');
        } else if (err.response?.status === 400) {
            setErrMsg('Missing username or password');
        } else if (err.response?.status === 401) {
            setErrMsg('Unauthorized');
        } else {
            setErrMsg('Login failed');
        }
        errRef.current.focus();
    }
};
  return (
    <div className="login-container">
      <section>
        <p ref={errRef}>{errMsg}</p>
      </section>
      <div className="login-form">
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
          <label htmlFor="user">Email or Login</label>
          <input 
            type="text" 
            id="user" 
            name="user" 
            ref={userRef}
            onChange={(e) => setUser(e.target.value)} 
            value={user} 
            required 
          />
          
          <label htmlFor="password">Password</label>
          <input 
            type="password" 
            id="password" 
            name="password" 
            ref={userRef}
            onChange={(e) => setPwd(e.target.value)} 
            value={pwd} 
            required 
          />
          
          <button type="submit">Login</button>
        </form>
        <p className="register-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
