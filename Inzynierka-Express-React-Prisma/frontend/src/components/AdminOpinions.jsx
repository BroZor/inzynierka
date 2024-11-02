import React, { useState, useEffect } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import './css/AdminOpinions.css';

const AdminOpinions = () => {
  const axiosPrivate = useAxiosPrivate();
  const [opinionReports, setOpinionReports] = useState([]);
  const [errMsg, setErrMsg] = useState('');

  // Pobieranie zgłoszeń opinii
  useEffect(() => {
    const fetchOpinionReports = async () => {
      try {
        const response = await axiosPrivate.get('/admin/reports/opinions');
        if (response.data && Array.isArray(response.data)) {
          setOpinionReports(response.data);
        } else {
          console.error('Odpowiedź nie jest tablicą:', response.data);
          setOpinionReports([]);
        }
      } catch (error) {
        console.error('Błąd podczas pobierania zgłoszeń opinii:', error);
        setErrMsg('Nie udało się pobrać zgłoszeń opinii.');
      }
    };
    fetchOpinionReports();
  }, [axiosPrivate]);

  // Aktualizacja statusu zgłoszenia opinii
  const handleResolve = async (reportId, action) => {
    const endpoint = action === 'resolve' ? `/admin/reports/opinions/${reportId}/resolve` : `/admin/reports/opinions/${reportId}/dismiss`;
    try {
      await axiosPrivate.put(endpoint);
      setOpinionReports(opinionReports.map(report => 
        report.id === reportId ? { ...report, status: action === 'resolve' ? 'zakończone' : 'umorzone' } : report
      ));
    } catch (error) {
      console.error('Błąd podczas aktualizacji zgłoszenia opinii:', error);
      setErrMsg('Nie udało się zaktualizować zgłoszenia opinii.');
    }
  };

  return (
    <div className="admin-opinions-container">
      <h2>Zgłoszenia Opinii</h2>
      {errMsg && <p className="error-message">{errMsg}</p>}
      <ul className="opinion-list">
        {opinionReports.map(report => (
          <li className="opinion-item" key={report.id}>
            <strong>Opis zgłoszenia:</strong> {report.description} <br/>
            <strong>Użytkownik:</strong> {report.user_report_opinion_User_idTouser.name} <br/> {/* Upewnij się, że nazwa pola jest poprawna */}
            <strong>Status:</strong> {report.status} <br/>
            <button className="toggle-button resolve" onClick={() => handleResolve(report.id, 'resolve')}>Zakończ</button>
            <button className="toggle-button dismiss" onClick={() => handleResolve(report.id, 'dismiss')}>Umoruj</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminOpinions;
