import React, { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate'; 
import './css/AdminPanel.css';

const AdminPanel = () => {
  const axiosPrivate = useAxiosPrivate();
  const [userCount, setUserCount] = useState(0);
  const [eventReportCount, setEventReportCount] = useState(0);
  const [opinionReportCount, setOpinionReportCount] = useState(0);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const userResponse = await axiosPrivate.get('/admin/users');
        setUserCount(userResponse.data.length);

        const eventReportsResponse = await axiosPrivate.get('/admin/reports/events');
        setEventReportCount(eventReportsResponse.data.length);

        const opinionReportsResponse = await axiosPrivate.get('/admin/reports/opinions');
        setOpinionReportCount(opinionReportsResponse.data.length);
      } catch (error) {
        console.error('Error fetching admin data:', error);
      }
    };

    fetchAdminData();
  }, [axiosPrivate]);

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>Admin Panel</h1>
        <nav>
          <ul>
            <li><Link to="users">User Management</Link></li>
            <li><Link to="opinions">Reported Opinions</Link></li>
            <li><Link to="events">Reported Events</Link></li>
          </ul>
        </nav>
      </header>
      <main>
        {/* <div className="admin-summary">
          <h2>Summary</h2>
          <p><strong>Users:</strong> {userCount}</p>
          <p><strong>Reported Events:</strong> {eventReportCount}</p>
          <p><strong>Reported Opinions:</strong> {opinionReportCount}</p>
        </div> */}
        
        <div className="admin-legend">
          <h3>Button Legend</h3>
          <ul>
            <li>
              <button className="toggle-button resolve">RESOLVE</button> - Mark the report as resolved and block the associated content.
            </li>
            <li>
              <button className="toggle-button dismiss">DISMISS</button> - Dismiss the report and keep the content active.
            </li>
            <li>
      <button className="toggle-button block">BLOCK</button> - Block the associated event or opinion.
    </li>
    <li>
      <button className="toggle-button unblock">UNBLOCK</button> - Unblock the associated event or opinion.
    </li>
          </ul>
        </div>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminPanel;


