import React, { useState, useEffect } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import './css/AdminOpinions.css';

const AdminOpinions = () => {
  const axiosPrivate = useAxiosPrivate();
  const [opinionReports, setOpinionReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [errMsg, setErrMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Fetching opinion reports
  useEffect(() => {
    const fetchOpinionReports = async () => {
      try {
        const response = await axiosPrivate.get('/admin/reports/opinions');
        if (response.data && Array.isArray(response.data)) {
          setOpinionReports(response.data);
          setFilteredReports(response.data);
        } else {
          console.error('Response is not an array:', response.data);
          setOpinionReports([]);
          setFilteredReports([]);
        }
      } catch (error) {
        console.error('Error fetching opinion reports:', error);
        setErrMsg('Failed to fetch opinion reports.');
      }
    };
    fetchOpinionReports();
  }, [axiosPrivate]);

  // Handle status updates
  const handleResolve = async (reportId, action) => {
    const endpoint = action === 'resolve' ? `/admin/reports/opinions/${reportId}/resolve` : `/admin/reports/opinions/${reportId}/dismiss`;
    try {
      await axiosPrivate.put(endpoint);
      setOpinionReports(opinionReports.map(report => {
        if (report.id === reportId) {
          return {
            ...report,
            status: action === 'resolve' ? 'resolved' : 'dismissed',
            opinion: {
              ...report.opinion,
              status: action === 'resolve' ? 'blocked' : report.opinion.status 
            }
          };
        }
        return report;
      }));
      filterReports(searchTerm, filterStatus);
    } catch (error) {
      console.error('Error updating opinion report:', error);
      setErrMsg('Failed to update opinion report.');
    }
  };
  
  // Search and filter reports
  const handleSearchChange = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    filterReports(term, filterStatus);
  };

  const handleFilterChange = (status) => {
    setFilterStatus(status);
    filterReports(searchTerm, status);
  };

  const filterReports = (term, statusFilter) => {
    const filtered = opinionReports.filter(report => {
      const matchesSearch = report.opinion.event.name.toLowerCase().includes(term);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'resolved' && report.status === 'resolved') ||
        (statusFilter === 'dismissed' && report.status === 'dismissed');
      return matchesSearch && matchesStatus;
    });
    setFilteredReports(filtered);
  };

  return (
    <div className="admin-opinions-container">
      <h2>Opinion Reports</h2>
      {errMsg && <p className="error-message">{errMsg}</p>}
      
      
      <div className="search-filter">
        <input 
          type="text" 
          placeholder="Search by event name..." 
          value={searchTerm} 
          onChange={handleSearchChange} 
        />
        <div className="filter-options">
          <label>
            <input 
              type="radio" 
              value="all" 
              checked={filterStatus === 'all'} 
              onChange={() => handleFilterChange('all')} 
            />
            All
          </label>
          <label>
            <input 
              type="radio" 
              value="resolved" 
              checked={filterStatus === 'resolved'} 
              onChange={() => handleFilterChange('resolved')} 
            />
            Resolved
          </label>
          <label>
            <input 
              type="radio" 
              value="dismissed" 
              checked={filterStatus === 'dismissed'} 
              onChange={() => handleFilterChange('dismissed')} 
            />
            Dismissed
          </label>
        </div>
      </div>

      <ul className="opinion-list">
        {filteredReports.map(report => (
          <li className="opinion-item" key={report.id}>
            <strong>Reported By:</strong> {report.user_report_opinion_User_idTouser.name} <br/>
            <strong>Event:</strong> {report.opinion.event.name} <br/>
            <strong>Opinion Description:</strong> {report.opinion.description} <br/>
           
            <strong>Status:</strong> {report.status} <br/>
            
            
            <button className="toggle-button resolve" onClick={() => handleResolve(report.id, 'resolve')}>Resolve</button>
            <button className="toggle-button dismiss" onClick={() => handleResolve(report.id, 'dismiss')}>Dismiss</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminOpinions;
