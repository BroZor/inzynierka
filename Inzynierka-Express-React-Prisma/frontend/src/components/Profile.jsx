import React, { useEffect, useState } from 'react';
import './css/Profile.css';
import defaultProfilePicture from '../assets/images.jpg'; // Update path as necessary
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useRefreshToken from '../hooks/useRefreshToken';
import { useNavigate } from 'react-router-dom';

const Profile = ({ userId }) => {
  const [users, setUsers] = useState([]);
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  const refresh = useRefreshToken();

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const getUsers = async () => {
      try {
        const response = await axiosPrivate.get('/users', {
          signal: controller.signal,
        });
        if (isMounted) setUsers(response.data);
      } catch (err) {
        console.error(err);
        navigate('/login', { replace: true });
      }
    };

    getUsers();

    return () => {
      isMounted = false;
    };
  }, [axiosPrivate, navigate]);

  const staticProfile = {
    name: 'JohnDoe',
    email: 'john.doe@example.com',
    login: 'john_doe',
    password: '********',
    firstname: 'John',
    surname: 'Doe',
    birthdate: '1990-01-01',
    status: 'Active',
    countryName: 'USA',
    stateName: 'California',
    cityName: 'Los Angeles',
    admin: false,
    created_at: '2020-01-01',
    status_changed_at: '2021-01-01',
    profilePicture: defaultProfilePicture,
  };

  const loggedIn = !!userId;

  const [profile, setProfile] = useState(staticProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [image, setImage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    console.log('Profile updated:', profile);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setProfile(staticProfile);
  };

  const handleDeactivate = () => {
    console.log('Account deactivated');
  };

  return (
    <div className="profile-container">
      
      <div className="user-list">
        {Array.isArray(users) && users.length > 0 ? (
          users.map((user, index) => (
            <div key={index} className="user-item">
              <p>{user.name}</p>
            </div>
          ))
        ) : (
          <p>No users available.</p>
        )}
      </div>

      <div className="profile-details">
        <div className="profile-picture">
          <img
            src={image || profile.profilePicture}
            alt="Profile"
            className="profile-picture-img"
          />
          {isEditing && (
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="profile-picture-upload"
            />
          )}
        </div>

        <div className="profile-info">
          <h2>Personal Information</h2>
          {isEditing ? (
            <div className="profile-edit">
              <label>
                <strong>Login:</strong>
                <input
                  type="text"
                  name="login"
                  value={profile.login}
                  onChange={handleChange}
                  disabled={!loggedIn}
                />
              </label>
              <label>
                <strong>Email:</strong>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  disabled={!loggedIn}
                />
              </label>
              <label>
                <strong>Password:</strong>
                <input
                  type="password"
                  name="password"
                  value={profile.password}
                  onChange={handleChange}
                  disabled={!loggedIn}
                />
              </label>
              <label>
                <strong>First Name:</strong>
                <input
                  type="text"
                  name="firstname"
                  value={profile.firstname}
                  onChange={handleChange}
                  disabled={!loggedIn}
                />
              </label>
              <label>
                <strong>Last Name:</strong>
                <input
                  type="text"
                  name="surname"
                  value={profile.surname}
                  onChange={handleChange}
                  disabled={!loggedIn}
                />
              </label>
              <label>
                <strong>Birthdate:</strong>
                <input
                  type="date"
                  name="birthdate"
                  value={profile.birthdate}
                  onChange={handleChange}
                  disabled={!loggedIn}
                />
              </label>
              <div className="profile-edit-buttons">
                <button onClick={handleSave}>Save</button>
                <button onClick={handleCancel}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="profile-view">
              <p><strong>Login:</strong> {profile.login}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>First Name:</strong> {profile.firstname}</p>
              <p><strong>Last Name:</strong> {profile.surname}</p>
              <p><strong>Birthdate:</strong> {profile.birthdate}</p>
              {loggedIn && (
                <div className="profile-action-buttons">
                  <button onClick={() => setIsEditing(true)}>Edit Profile</button>
                  <button onClick={handleDeactivate} className="deactivate-button">
                    Deactivate Account
                  </button>
                </div>
              )}
            </div>
          )}

          <h2>Contact Information</h2>
          <p><strong>Country:</strong> {profile.countryName}</p>
          <p><strong>State:</strong> {profile.stateName}</p>
          <p><strong>City:</strong> {profile.cityName}</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
