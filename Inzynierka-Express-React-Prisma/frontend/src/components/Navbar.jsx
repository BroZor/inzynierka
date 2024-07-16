import React, { useEffect, useState } from "react";
import {Link} from "react-router-dom";
import './css/Navbar.css'

const Navbar=()=>{
    return(<nav className='navbar'>
        <div className='navbar-left'>
            <Link to="/" className='navbar-brand'>Happening</Link>
        </div>

        <div className='navbar-right'>
            <Link to="/" className='navbar-link'>Happening</Link>
            <Link to="/login" className="navbar-link">Login</Link>
            <Link to="/register" className="navbar-link">Register</Link>
        </div>
    </nav> 
    )
}
export default Navbar;
