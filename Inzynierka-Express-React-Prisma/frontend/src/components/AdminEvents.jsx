import React, { useState, useEffect } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import './css/AdminEvents.css';

const AdminEventReports = () => {
  const axiosPrivate = useAxiosPrivate();
  const [eventReports, setEventReports] = useState([]);
  const [errMsg, setErrMsg] = useState('');

  // Pobieranie zgłoszeń wydarzeń
  useEffect(() => {
    const fetchEventReports = async () => {
      try {
        const response = await axiosPrivate.get('/admin/reports/events');
        setEventReports(response.data);
      } catch (error) {
        console.error('Błąd podczas pobierania zgłoszeń wydarzeń:', error);
        setErrMsg('Nie udało się pobrać zgłoszeń wydarzeń.');
      }
    };
    fetchEventReports();
  }, [axiosPrivate]);

  // Aktualizacja statusu zgłoszenia wydarzenia
  const handleResolve = async (reportId, action) => {
    const endpoint = action === 'resolve' ? `/admin/reports/events/${reportId}/resolve` : `/admin/reports/events/${reportId}/dismiss`;
    try {
      await axiosPrivate.put(endpoint);
      setEventReports(eventReports.map(report => 
        report.id === reportId ? { ...report, status: action === 'resolve' ? 'zakończone' : 'umorzone' } : report
      ));
    } catch (error) {
      console.error('Błąd podczas aktualizacji zgłoszenia wydarzenia:', error);
      setErrMsg('Nie udało się zaktualizować zgłoszenia wydarzenia.');
    }
  };

  return (
    <div className="admin-users-container">
      <h2>Zgłoszenia Wydarzeń</h2>
      {errMsg && <p className="error-message">{errMsg}</p>}
      <ul className="user-list">
        {eventReports.map(report => (
          <li className="user-item" key={report.id}>
            <strong>Opis zgłoszenia:</strong> {report.description} <br/>
            <strong>Wydarzenie:</strong> {report.event.name} <br/> {/* Zmiana z title na name */}
            <strong>Status:</strong> {report.status} <br/>
            <button className="toggle-button resolve" onClick={() => handleResolve(report.id, 'resolve')}>Zakończ</button>
            <button className="toggle-button dismiss" onClick={() => handleResolve(report.id, 'dismiss')}>Umoruj</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminEventReports;
