// src/components/AdminReports.jsx
import React from 'react';

const AdminReports = () => {
  // Przykładowe dane do wyświetlenia (w rzeczywistości te dane byłyby pobierane z backendu)
  const reports = [
    { id: 1, content: "Świetna aplikacja, polecam!", user: "Anna" },
    { id: 2, content: "Zgubiłem swoje hasło, proszę o pomoc.", user: "Krzysztof" },
    { id: 3, content: "Interfejs mógłby być bardziej intuicyjny.", user: "Marta" }
  ];

  return (
    <div>
      <h2>Zgłoszenia Opinii</h2>
      {reports.length > 0 ? (
        <ul>
          {reports.map(report => (
            <li key={report.id}>
              <strong>{report.user}:</strong> {report.content}
            </li>
          ))}
        </ul>
      ) : (
        <p>Brak zgłoszeń.</p>
      )}
    </div>
  );
};

export default AdminReports;
