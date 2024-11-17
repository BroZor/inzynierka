import React, { useRef, useState, useEffect } from 'react';
import './css/Login.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.jsx';
import axios from '../api/axios.jsx';
import Joi from 'joi';

const Login = () => {

  const { setAuth } = useAuth(); // auth na globalny stan

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const userRef = useRef(); // ustawienie focusu na konkretne pole formularza
  const errRef = useRef();

  const [user, setUser] = useState('');
  const [pwd, setPwd] = useState('');
  const [errors, setErrors] = useState({});
  const [errMsg, setErrMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(''); // stan do przechowywania komunikatu o sukcesie



  useEffect(() => {
    userRef.current.focus();
  }, []);

  useEffect(() => {
    setErrMsg(''); // przy zmianie usuwa błędne komunikaty
  }, [user, pwd]);

 //validate data
 
 const schema = Joi.object({
  user: Joi.string().required().messages({
    'string.empty': 'Email or Login is required'
  }),
  pwd: Joi.string().required().messages({
    'string.empty': 'Password is required'
  })
});
const handleErrors = (err) => {
  if (!err?.response) {
    setErrMsg('No response from server. Please check your connection.');
  } else if (err.response?.status === 400) {
    setErrMsg('Invalid login credentials. Please check your username and password.');
  } else if (err.response?.status === 401) {
    setErrMsg('Unauthorized access. Please check your credentials.');
  } else if (err.response?.status === 404) {
    setErrMsg('User not found. Please register first.');
  } else {
    setErrMsg('An unknown error occurred. Please try again later.');
  }
  setSuccessMsg('');
};

const validate = () => {
  const result = schema.validate({ user, pwd }, { abortEarly: false });
  if (!result.error) return null;

  const errorData = {};
  result.error.details.forEach((error) => {
    errorData[error.path[0]] = error.message;
  });

  return errorData;
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    setErrors(errors || {});
    if (errors) return;

    try {
      const response = await axios.post('/login',
        JSON.stringify({ user, pwd }),
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true
        }
      );
      console.log(JSON.stringify(response?.data));


      setAuth({ user, pwd, accessToken: response.data.accessToken });
      setUser('');
      setPwd('');
      setSuccessMsg('Zalogowano'); // ustawienie komunikatu o sukcesie
      setErrMsg(''); // wyczyszczenie komunikatu o błędzie
        navigate(from, { replace: true }); // przekierowanie po 2 sekundach
        window.location.reload();
    } catch (err) {
      if (!err?.response) {
        setErrMsg('No server response');
      } else if (err.response?.status === 400) {
        setErrMsg('Missing username or password');
      } else if (err.response?.status === 401) {
        setErrMsg(err.response?.data?.message);
      } else if (err.response?.status === 403) {
        setErrMsg(err.response?.data?.message);
      } else {
        setErrMsg('Login failed. Please try again later.');
      }

      setSuccessMsg(''); // wyczyszczenie komunikatu o sukcesie
    }
  };

  

  return (
    <div className="login-container">
      
      <div className="login-form">
        <h1>Login</h1>
        <section>
  {errMsg && <p ref={errRef} className="errmsg">{errMsg}</p>}
  {successMsg && <p className="successmsg">{successMsg}</p>}
</section>
        <form onSubmit={handleSubmit}  noValidate>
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
          {errors.user && <p className="errmsg">{errors.user}</p>}
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            onChange={(e) => setPwd(e.target.value)}
            value={pwd}
            required
          />
          {errors.pwd && <p className="errmsg">{errors.pwd}</p>}
          <button type="submit">Login</button>
        </form>
        <p className="register-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
        <p className="forgot-password-link">
          Forgot your password? <Link to="/forgot-password">Reset it here</Link>
        </p>

      </div>
    </div>
  );
};

export default Login;