// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";
import './css/Navbar.css';

const Navbar = () => {
  return (
    <nav className='navbar'>
      <div className='navbar-left'>
        <Link to="/" className='navbar-brand'>Happening</Link>
      </div>

      <div className='navbar-right'>
        <Link to="/" className="navbar-link">Home</Link>
        <Link to="/events" className="navbar-link">Events</Link>
        <Link to="/create-event" className="navbar-link">Create Event</Link>
        <Link to="/profile" className="navbar-link">Profile</Link>
        <Link to="/login" className="navbar-link">Login</Link>
        <Link to="/register" className="navbar-link">Register</Link>
      </div>
    </nav>
  );
};

export default Navbar;
