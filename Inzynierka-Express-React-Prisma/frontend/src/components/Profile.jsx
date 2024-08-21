import React, { useEffect, useState } from 'react';
import './css/Profile.css';
import defaultProfilePicture from '../assets/images.jpg'; // Update path as necessary
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useRefreshToken from '../hooks/useRefreshToken';
import {useNavigate, useLocation} from 'react-router-dom'
const Profile = ({ userId }) => {

  const [users, setUsers] = useState();
const axiosPrivate = useAxiosPrivate();
const navigate = useNavigate();
const refresh = useRefreshToken();

  useEffect(() => {
        let isMounted = true;
        const controller = new AbortController();

        const getUsers = async () => {
            try {
                const response = await axiosPrivate.get('/users', {
                    signal: controller.signal
                });
                console.log(response.data);
                isMounted && setUsers(response.data);
            } catch (err) {
                console.error(err);
                navigate('/login', { state: { from: location }, replace: true });
            }
        }

        getUsers();

        return () => {
            isMounted = false;
           // controller.abort();
        }
    }, [axiosPrivate]);



  // Static profile data for demonstration
  const staticProfile = {
    name: 'JohnDoe',
    email: 'john.doe@example.com',
    login: 'john_doe',
    password: '********', // Masked for security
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
    profilePicture: defaultProfilePicture
  };

  // Determine if user is logged in
 const loggedIn = userId ? true : false;

  // State management
  const [profile, setProfile] = useState(staticProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [image, setImage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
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
    // Here you would typically send a request to save the updated profile
    console.log('Profile updated:', profile);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset profile to initial static data if canceled
    setProfile(staticProfile);
  };

  return (
    <div className="profile-container">
<button onClick={()=> refresh()} ></button>
<p>Users :</p>
      <div>
        {Array.isArray(users) && users.length > 0 ? (
          users.map((user, index) => (
            <div key={index}>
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
            <label>
              <strong>Status:</strong>
              <input
                type="text"
                name="status"
                value={profile.status}
                onChange={handleChange}
                disabled={!loggedIn}
              />
            </label>
            <label>
              <strong>Country:</strong>
              <input
                type="text"
                name="countryName"
                value={profile.countryName}
                onChange={handleChange}
                disabled={!loggedIn}
              />
            </label>
            <label>
              <strong>State:</strong>
              <input
                type="text"
                name="stateName"
                value={profile.stateName}
                onChange={handleChange}
                disabled={!loggedIn}
              />
            </label>
            <label>
              <strong>City:</strong>
              <input
                type="text"
                name="cityName"
                value={profile.cityName}
                onChange={handleChange}
                disabled={!loggedIn}
              />
            </label>
            <label>
              <strong>Admin:</strong>
              <input
                type="checkbox"
                name="admin"
                checked={profile.admin}
                onChange={(e) => handleChange({ target: { name: 'admin', value: e.target.checked } })}
                disabled={!loggedIn}
              />
            </label>
            <label>
              <strong>Created At:</strong>
              <input
                type="text"
                name="created_at"
                value={profile.created_at}
                onChange={handleChange}
                disabled
              />
            </label>
            <label>
              <strong>Status Changed At:</strong>
              <input
                type="text"
                name="status_changed_at"
                value={profile.status_changed_at}
                onChange={handleChange}
                disabled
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
            <p><strong>Password:</strong> {profile.password}</p>
            <p><strong>First Name:</strong> {profile.firstname}</p>
            <p><strong>Last Name:</strong> {profile.surname}</p>
            <p><strong>Birthdate:</strong> {profile.birthdate}</p>
            <p><strong>Status:</strong> {profile.status}</p>
            <p><strong>Country:</strong> {profile.countryName}</p>
            <p><strong>State:</strong> {profile.stateName}</p>
            <p><strong>City:</strong> {profile.cityName}</p>
            <p><strong>Admin:</strong> {profile.admin ? 'Yes' : 'No'}</p>
            <p><strong>Created At:</strong> {profile.created_at}</p>
            <p><strong>Status Changed At:</strong> {profile.status_changed_at}</p>
            {loggedIn && <button onClick={() => setIsEditing(true)}>Edit Profile</button>}
          </div>
        )}
      </div>
      
    </div>
  );
};

export default Profile;
