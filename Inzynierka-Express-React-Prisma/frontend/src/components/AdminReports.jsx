// import React, { useState, useEffect } from 'react';

// const AdminReports = () => {
//   const [reports, setReports] = useState([]);

//   useEffect(() => {
//     const fetchReports = async () => {
//       try {
//         const response = await fetch('http://localhost:3000/admin/event-reports');
//         if (!response.ok) throw new Error("Błąd w pobieraniu danych z serwera");
        
//         const data = await response.json();

//         // Przetwarzamy dane, aby wyświetlać tylko status i nazwę użytkownika
//         const processedReports = data.map(report => ({
//           id: report.id,
//           status: report.status,
//           user: report.user_report_event_User_idTouser.name
//         }));

//         setReports(processedReports);
//       } catch (error) {
//         console.error('Błąd podczas pobierania zgłoszeń:', error);
//       }
//     };

//     fetchReports();
//   }, []);

//   const handleResolveReport = (reportId) => {
//     // Zmienia lokalnie status zgłoszenia na "zakończone"
//     setReports(reports.map(report => 
//       report.id === reportId ? { ...report, status: 'zakończone' } : report
//     ));
//   };

//   return (
//     <div>
//       <h2>Zgłoszenia</h2>
//       {reports.length > 0 ? (
//         <ul>
//           {reports.map(report => (
//             <li key={report.id}>
//               <strong>{report.user}:</strong> - <span>{report.status}</span>
//               {report.status === 'oczekujące' && (
//                 <button onClick={() => handleResolveReport(report.id)}>RozpaaaaaaaaaaaStrz</button>
//               )}
//             </li>
//           ))}
//         </ul>
//       ) : (
//         <p>Brak zgłoszeń.</p>
//       )}
//     </div>
//   );
// };

// export default AdminReports;
