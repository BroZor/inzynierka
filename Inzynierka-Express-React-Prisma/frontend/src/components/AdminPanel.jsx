import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import './css/AdminPanel.css'; 

const AdminPanel = () => {
  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>Admin Panel</h1>
        <nav>
          <ul>
          <li><Link to="users">User management</Link></li> 
            <li><Link to="opinions">Reported opinions</Link></li>
            <li><Link to="events">Reported events</Link></li>
          </ul>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminPanel;
