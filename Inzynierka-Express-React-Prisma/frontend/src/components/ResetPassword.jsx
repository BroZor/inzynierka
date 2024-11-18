import React, { useState } from 'react';
import axios from '../api/axios';
import { useParams } from 'react-router-dom';
import Joi from 'joi';
import './css/ResetPassword.css';
import { useNavigate } from 'react-router-dom';

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const passwordSchema = Joi.string()
  .min(8)
  .max(30)
  .pattern(new RegExp(/[!@#$%^&*(),.?":{}|<>]/))
  .required()
  .messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password must be at most 30 characters long',
    'string.pattern.base': 'Password must contain at least one special character'
  });
  const validatePassword = (password) => {
    const { error } = passwordSchema.validate(password);
    return error ? error.message : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validatePassword(password);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    try {
      const response = await axios.post(`/reset-password/${token}`, { password });
      setMessage('Password has been reset successfully.');
      setError('');
      setTimeout(() => {
        navigate('/login');
      }, 3000);

    } catch (err) {
      setError('Failed to reset password. Please try again later.');
      setMessage('');
    }
  };

  return (
    <div className="reset-password-container">
      <h1>Reset Password</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="password">New Password:</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
         
        <label htmlFor="confirmPassword">Confirm New Password:</label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        {message && (
          <p
            style={{
              color: message === 'Password has been reset successfully.' ? 'green' : 'red',
            }}
          >
            {message}
          </p>
        )}
        <button type="submit">Reset Password</button>
      </form>
      
    </div>
  );
};

export default ResetPassword;