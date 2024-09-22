import React, { useState, useEffect } from 'react';
import axios from '../api/axios';

const Reports = () => {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    // Funkcja pobierająca raporty z API
    const fetchReports = async () => {
      try {
        const response = await axios.get('/reports');
        setReports(response.data); // `response.data` zawiera dane
      } catch (error) {
        console.error('Błąd podczas pobierania raportów:', error);
      }
    };

    fetchReports();
  }, []);

  return (
    <div>
      <h1>Raporty</h1>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>ID</th>
            <th>Event ID</th>
            <th>User ID</th>
            <th>Description</th>
            <th>Status</th>
            <th>Admin ID</th>
            <th>Akcja</th>
          </tr>
        </thead>
        <tbody>
          {reports.map(report => (
            <tr key={report.id}>
              <td>{report.id}</td>
              <td>{report.Event_id}</td>
              <td>{report.User_id}</td>
              <td>{report.description}</td>
              <td>{report.status || 'Brak'}</td>
              <td>{report.Admin_id || 'Brak'}</td>
              <td>
                <button onClick={() => viewReportDetails(report.id)}>
                  Zobacz więcej
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Funkcja do przekierowania do szczegółów raportu
const viewReportDetails = (id) => {
  window.location.href = `/reports/${id}`;
};

export default Reports;
