import React, { useState, useEffect } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import './css/AdminUsers.css';

const AdminUsers = () => {
  const axiosPrivate = useAxiosPrivate();
  const [users, setUsers] = useState([]);
  const [errMsg, setErrMsg] = useState('');

  // Pobranie listy użytkowników
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axiosPrivate.get('/admin/users');
        setUsers(response.data);
      } catch (error) {
        console.error('Błąd podczas pobierania użytkowników:', error);
        setErrMsg('Nie udało się pobrać listy użytkowników.');
      }
    };
    fetchUsers();
  }, [axiosPrivate]);

  // Funkcja zmieniająca status użytkownika (blokuj/odblokuj)
  const handleToggleBan = async (userId, currentStatus) => {
    console.log('User ID:', userId);
    if (!userId) {
      console.error('Nieprawidłowy identyfikator użytkownika');
      return;
    }

    const action = currentStatus === 'aktywny' ? 'zablokować' : 'odblokować';
    if (window.confirm(`Czy na pewno chcesz ${action} tego użytkownika?`)) {
      try {
        if (currentStatus === 'aktywny') {
          await axiosPrivate.put(`/admin/users/${userId}/block`);
        } else {
          await axiosPrivate.put(`/admin/users/${userId}/unblock`);
        }

        // Aktualizacja stanu lokalnego
        const updatedUsers = users.map(user => 
          user.id === userId 
            ? { ...user, status: currentStatus === 'aktywny' ? 'zablokowany' : 'aktywny' }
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
      <h1>Zarządzanie Użytkownikami</h1>
      {errMsg && <p className="error-message">{errMsg}</p>}
      {users.length > 0 ? (
        <ul className="user-list">
          {users.map(user => (
            <li key={user.id} className="user-item">
              <span>{user.name}</span> - <span>{user.status}</span>
              <button
                onClick={() => handleToggleBan(user.id, user.status)}
                className={`toggle-button ${user.status === 'aktywny' ? 'ban' : 'unban'}`}
                disabled={user.role === 'admin'} // Zablokuj możliwość edycji dla admina
              >
                {user.status === 'aktywny' ? 'Zablokuj' : 'Odblokuj'}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Brak użytkowników.</p>
      )}
    </div>
  );
};

export default AdminUsers;
