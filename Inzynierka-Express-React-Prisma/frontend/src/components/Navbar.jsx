// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";
import './css/Navbar.css';
import useAuth from '../hooks/useAuth.jsx';
import { useNavigate } from "react-router-dom";
import useLogout from "../hooks/useLogout";

const Navbar = () => {
  const { auth } = useAuth();
  const logout = useLogout();
  const navigate = useNavigate();
  
  const signOut = async () => {
    const confirmation = window.confirm("Are you sure you want to log out?");
    if (confirmation) {
      await logout();
      navigate('/');
    }
  };
  

  return (
    <nav className='navbar'>
      <div className='navbar-left'>
        <Link to="/" className='navbar-brand'>Happening</Link>
      </div>

      <div className='navbar-right'>
        <Link to="/" className="navbar-link">Home</Link>
        
        {auth?.accessToken ? (
          <>
            {auth.role === 'admin' ? ( 
              <>
                <Link to="/admin" className="navbar-link">Admin Panel</Link>
                <Link to="/admin/users" className="navbar-link">User Management</Link>
                <Link to="/admin/opinions" className="navbar-link">Reported Opinion</Link>
                <Link to="/admin/events" className="navbar-link">Reported Events</Link>
                
                <Link to="/" className="navbar-link logout-link" onClick={signOut}>Log out</Link>
              </>
            ) : (
              // Dla zwykłych użytkowników
              <>
                <Link to="/events" className="navbar-link">Events</Link>
                <Link to="/my-events" className="navbar-link">My Events</Link>
                <Link to="/create-event" className="navbar-link">Create Event</Link>
                <Link to="/profile" className="navbar-link">Profile</Link>
                <Link to="/" className="navbar-link logout-link" onClick={signOut}>Log out</Link>
              </>
            )}
          </>
        ) : (
          <>
            <Link to="/login" className="navbar-link">Login</Link>
            <Link to="/register" className="navbar-link">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
