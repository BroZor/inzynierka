import React, { useState, useEffect } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { Link } from 'react-router-dom';
import './css/AdminEvents.css';

const AdminEventReports = () => {
  const axiosPrivate = useAxiosPrivate();
  const [eventReports, setEventReports] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchEventReports = async () => {
      try {
        const response = await axiosPrivate.get('/admin/reports/events');
        console.log('Event Reports from API:', response.data);
        setEventReports(response.data);
      } catch (error) {
        console.error('Błąd podczas pobierania zgłoszeń wydarzeń:', error);
        setErrorMessage('Nie udało się pobrać zgłoszeń wydarzeń.');
      }
    };
    fetchEventReports();
  }, [axiosPrivate]);

  const handleResolve = async (reportId, action) => {
    const endpoint = action === 'resolve' ? `/admin/reports/events/${reportId}/resolve` : `/admin/reports/events/${reportId}/dismiss`;
    try {
      const response = await axiosPrivate.put(endpoint);
      const updatedReport = response.data;

      setEventReports(eventReports.map(report => {
        if (report.id === reportId) {
          return {
            ...report,
            status: action === 'resolve' ? 'resolved' : 'dismissed',
            event: {
              ...report.event,
              status: action === 'resolve' ? 'blocked' : 'active'
            }
          };
        }
        return report;
      }));
    } catch (error) {
      console.error('Błąd podczas aktualizacji zgłoszenia wydarzenia:', error);
      setErrorMessage('Nie udało się zaktualizować zgłoszenia wydarzenia.');
    }
  };

  
  const filteredReports = eventReports.filter(report => {
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    const matchesSearch = report.event?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  

  return (
    <div className="admin-event-reports-container">
      <h2>Event Reports</h2>
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <div className="search-filter">
        <input 
          type="text" 
          placeholder="Search by event name..." 
          className="search-input"
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
        <div className="filter-options">
          <label>
            <input 
              type="radio" 
              value="all" 
              checked={statusFilter === 'all'} 
              onChange={() => setStatusFilter('all')} 
            />
            All
          </label>
          <label>
            <input 
              type="radio" 
              value="resolved" 
              checked={statusFilter === 'resolved'} 
              onChange={() => setStatusFilter('resolved')} 
            />
            Resolved
          </label>
          <label>
            <input 
              type="radio" 
              value="dismissed" 
              checked={statusFilter === 'dismissed'} 
              onChange={() => setStatusFilter('dismissed')} 
            />
            Dismissed
          </label>
          <label>
            <input 
              type="radio" 
              value="active" 
              checked={statusFilter === 'active'} 
              onChange={() => setStatusFilter('active')} 
            />
            Open
          </label>
        </div>
      </div>
      
      <ul className="event-report-list">
  {filteredReports.map(report => (
    <li className="event-report-item" key={report.id}>
      <strong>Event:</strong>
      <Link to={`/admin/getevent/${report.event?.id || 'no-event'}`}>{report.event?.name || 'No Event Name'}</Link><br />
      <strong>Report Description:</strong> {report.description}<br />
      <strong>Reported By:</strong> {report.user_report_event_User_idTouser.name}<br /> 
      <strong>Status:</strong> {report.status && report.status.toUpperCase()}<br />
      {console.log('Report Status:', report.status)} {/* Dodaj logowanie */}
      
      {/* Przycisk RESOLVE i DISMISS dla raportów ze statusem "active" */}
      {report.status.toLowerCase() === 'active' && (
        <>
          <button className="toggle-button resolve" onClick={() => handleResolve(report.id, 'resolve')}>RESOLVE</button>
          <button className="toggle-button dismiss" onClick={() => handleResolve(report.id, 'dismiss')}>DISMISS</button>
        </>
      )}
      
      {/* Przycisk tylko dla raportów ze statusem "open" */}
      {report.status.toLowerCase() === 'open' && (
        <>
          <button className="toggle-button resolve" onClick={() => handleResolve(report.id, 'resolve')}>RESOLVE</button>
          <button className="toggle-button dismiss" onClick={() => handleResolve(report.id, 'dismiss')}>DISMISS</button>
        </>
      )}
    </li>
  ))}
</ul>

    </div>
  );
};

export default AdminEventReports;
