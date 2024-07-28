import React from 'react';
import './css/Register.css';
import { Link } from 'react-router-dom';

const Register = () => {
  return (
    <div className="register-container">
      <div className="register-form">
        <h1>Register</h1>
        <form>
          <label htmlFor="username">Login</label>
          <input type="text" id="username" name="username" required />
          
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
          
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" required />
          
          <button type="submit">Register</button>
        </form>
        <p className="register-link">
          Do have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
