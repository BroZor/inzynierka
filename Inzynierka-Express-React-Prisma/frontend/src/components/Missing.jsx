import React from 'react'
import './css/Missing.css'
import { useNavigate } from 'react-router-dom';


export const Missing = () => {
  const navigate = useNavigate();

  const goToHome = () => {
    navigate('/');
  };

  return (
    <div className="missing-container">
      <h1 className="missing-title">404 Page Not Found</h1>
      <p className="missing-message">You got lost. Click the button below to go back to the home page.</p>
      <button className="missing-button" onClick={goToHome}>
        Go to Home
      </button>
    </div>
  );
};

export default Missing;
