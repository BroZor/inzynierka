import React, { useState, useEffect } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import './css/AdminUsers.css';

const formatStatus = (status) => {
  return status.toUpperCase();  // Konwertowanie statusu na wielkie litery
};

const AdminUsers = () => {
  const axiosPrivate = useAxiosPrivate();
  const [users, setUsers] = useState([]);
  const [errMsg, setErrMsg] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Pobranie listy użytkowników
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axiosPrivate.get('/admin/users');
        setUsers(response.data);
        setFilteredUsers(response.data);
      } catch (error) {
        console.error('Błąd podczas pobierania użytkowników:', error);
        setErrMsg('Nie udało się pobrać listy użytkowników.');
      }
    };
    fetchUsers();
  }, [axiosPrivate]);

  // Filtrowanie listy użytkowników
  useEffect(() => {
    const results = users.filter(user =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredUsers(results);
  }, [searchQuery, users]);

  // Funkcja zmieniająca status użytkownika (blokuj/odblokuj)
  const handleToggleBan = async (userId, currentStatus) => {
    if (!userId) {
      console.error('Nieprawidłowy identyfikator użytkownika');
      return;
    }

    const action = currentStatus === 'ACTIVE' ? 'block' : 'unblock';  // Upewnienie się, że status jest w formacie wielkimi literami
    if (window.confirm(`Are you sure you want to ${action} this user?`)) {
      try {
        if (currentStatus === 'ACTIVE') {
          await axiosPrivate.put(`/admin/users/${userId}/block`);
        } else {
          await axiosPrivate.put(`/admin/users/${userId}/unblock`);
        }

        // Aktualizacja stanu lokalnego
        const updatedUsers = users.map(user =>
          user.id === userId
            ? { ...user, status: currentStatus === 'ACTIVE' ? 'BLOCK' : 'ACTIVE' }
            : user
        );
        setUsers(updatedUsers);
      } catch (error) {
        console.error('Błąd podczas aktualizacji statusu użytkownika:', error);
        setErrMsg('Nie udało się zmienić statusu użytkownika.');
      }
    }
  };

  return (
    <div className="admin-users-container">
      <h1>User Management</h1>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      {errMsg && <p className="error-message">{errMsg}</p>}
      {filteredUsers.length > 0 ? (
        <ul className="user-list">
          {filteredUsers.map(user => (
            <li key={user.id} className="user-item">
              <span>{user.name}</span>  <span>{formatStatus(user.status)}</span>
              <button
                onClick={() => handleToggleBan(user.id, user.status)}
                className={`toggle-button ${user.status === 'ACTIVE' ? 'ban' : 'unban'}`}
                disabled={user.role === 'admin'} // Zablokuj możliwość edycji dla admina
              >
                {user.status === 'ACTIVE' ? 'Block' : 'Unblock'}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No users found.</p>
      )}
    </div>
  );
};

export default AdminUsers;

