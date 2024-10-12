import React, { useEffect, useState } from 'react';
import './css/Profile.css';
import defaultProfilePicture from '../assets/images.jpg'; // Update path as necessary
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useRefreshToken from '../hooks/useRefreshToken';
import { useNavigate } from 'react-router-dom';

const Profile = ({ userId }) => {
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  const refresh = useRefreshToken();
  
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    login: '',
    password: '',
    firstname: '',
    surname: '',
    birthdate: '',
    status: '',
    countryName: '',
    stateName: '',
    cityName: '',
    admin: false,
    created_at: '',
    status_changed_at: '',
    profilePicture: defaultProfilePicture,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [image, setImage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const getProfile = async () => {
      try {
        const response = await axiosPrivate.post('/profile-data', {
          signal: controller.signal,
        });
        setProfile(response.data); 
      } catch (err) {
        console.error(err);
      }
    };

    getProfile();

    return () => {
      controller.abort(); // Cleanup the abort controller
    };
  }, [axiosPrivate]);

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
    // Here you might want to call an API to save the updated profile
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Optionally fetch the profile again to discard changes
    // getProfile(); // Uncomment if needed
  };

  const handleDeactivate = () => {
    console.log('Account deactivated');
  };

  return (
    <div className="profile-container">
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
                />
              </label>
              <label>
                <strong>Email:</strong>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                />
              </label>
              <label>
                <strong>Password:</strong>
                <input
                  type="password"
                  name="password"
                  value={profile.password}
                  onChange={handleChange}
                />
              </label>
              <label>
                <strong>First Name:</strong>
                <input
                  type="text"
                  name="firstname"
                  value={profile.firstname}
                  onChange={handleChange}
                />
              </label>
              <label>
                <strong>Last Name:</strong>
                <input
                  type="text"
                  name="surname"
                  value={profile.surname}
                  onChange={handleChange}
                />
              </label>
              <label>
                <strong>Birthdate:</strong>
                <input
                  type="date"
                  name="birthdate"
                  value={profile.birthdate}
                  onChange={handleChange}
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
              <div className="profile-action-buttons">
                <button onClick={() => setIsEditing(true)}>Edit Profile</button>
                <button onClick={handleDeactivate} className="deactivate-button">
                  Deactivate Account
                </button>
              </div>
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
