import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../api/axios';

const ReportDetails = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await axios.get(`/reports/${id}`);
        setReport(response.data); // `response.data` już zawiera sparsowane dane
      } catch (error) {
        console.error('Błąd podczas pobierania szczegółów raportu:', error);
      }
    };

    fetchReport();
  }, [id]);

  if (!report) {
    return <div>Ładowanie...</div>;
  }

  return (
    <div>
      <h1>Szczegóły Raportu {report.id}</h1>
      <p><strong>Event ID:</strong> {report.Event_id}</p>
      <p><strong>User ID:</strong> {report.User_id}</p>
      <p><strong>Description:</strong> {report.description}</p>
      <p><strong>Status:</strong> {report.status || 'Brak'}</p>
      <p><strong>Admin ID:</strong> {report.Admin_id || 'Brak'}</p>
    </div>
  );
};

export default ReportDetails;
