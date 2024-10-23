import React, { useEffect, useState } from 'react';
import './css/Profile.css';
import defaultProfilePicture from '../assets/images.jpg'; // Update path as necessary
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useRefreshToken from '../hooks/useRefreshToken';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';

const Profile = ({ userId }) => {
  const axiosPrivate = useAxiosPrivate();
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [ErrMsg, setErrMsg] = useState('');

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
    const getCountries = async () => {
      try {
        const res = await axios.get('http://localhost:3000/countries');
        setCountries(res.data);
      } catch (error) {
        console.error("Couldn't get countries: ", error);
        setErrMsg('Could not load countries.');
      }
    };
    getCountries();
  }, []);

  useEffect(() => {
    const getStates = async () => {
      if (selectedCountry) {
        try {
          const res = await axios.get('http://localhost:3000/states', {
            params: { country: selectedCountry },
          });
          setStates(res.data);
        } catch (error) {
          console.error("Couldn't get states: ", error);
          setErrMsg('Could not load states.');
        }
      }
    };
    getStates();
  }, [selectedCountry]);

  useEffect(() => {
    const getCities = async () => {
      if (selectedState) {
        try {
          const res = await axios.get('http://localhost:3000/cities', {
            params: { state: selectedState },
          });
          setCities(res.data);
        } catch (error) {
          console.error("Couldn't get cities: ", error);
          setErrMsg('Could not load cities.');
        }
      }
    };
    getCities();
  }, [selectedState]);


  useEffect(() => {
    const controller = new AbortController();

    const getProfile = async () => {
      try {
        const response = await axiosPrivate.post('/profile-data', {
          signal: controller.signal,
        });
        console.log("controller signal");
        console.log(controller.signal);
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

  const handleCancel = () => {
    setIsEditing(false);
    // Optionally fetch the profile again to discard changes
    // getProfile(); // Uncomment if needed
  };

  const handleDeactivate = () => {
    console.log('Account deactivated');
  };

  const handleSave = async () => {
    setIsEditing(false);

    // Prepare the data to update
    const updatedProfile = {
      login: profile.login,
      email: profile.email,
      firstname: profile.firstname,
      surname: profile.surname,
      birthdate: profile.birthdate,
      countryId: selectedCountry,
      stateId: selectedState,
      cityId: selectedCity,
      
    };

    try {
      const response = await axiosPrivate.post('/update-profile-data', updatedProfile);
      
      if (response.status === 200) {
        alert('Profile updated successfully!');
        setProfile(response.data); // Update profile state with the latest data
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('There was an error updating your profile. Please try again later.');
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-details">
        

        <div className="profile-info">
          <h2>Personal Information</h2>
          {isEditing ? (
            <div className="profile-edit">
               <label>
                <strong>Username:</strong>
                <input
                  type="username"
                  name="username"
                  value={profile.name}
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
              <label htmlFor="country">Country</label>
          <select
            id="country"
            name="selectedCountry"
            onChange={(e) => setSelectedCountry(e.target.value)}
          >
            <option value="">Select Country</option>
            {countries.map((item, i) => (
              <option key={i} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <label htmlFor="state">State</label>
          <select
            id="state"
            name="selectedState"
            onChange={(e) => setSelectedState(e.target.value)}
          >
            <option value="">Select State</option>
            {states.map((item, i) => (
              <option key={i} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <label htmlFor="city">City</label>
          <select
            id="city"
            name="selectedCity"
            
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option value="">Select City</option>
            {cities.map((item, i) => (
              <option key={i} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>


              <div className="profile-edit-buttons">
                <button onClick={handleSave}>Save</button>
                <button onClick={handleCancel}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="profile-view">
              <p><strong>Login:</strong> {profile.login}</p>
              <p><strong>Username:</strong> {profile.name}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>First Name:</strong> {profile.firstname}</p>
              <p><strong>Last Name:</strong> {profile.surname}</p>
              <p><strong>Birthdate:</strong> {profile.birthdate}</p>
              <h2>Contact Information</h2>
              <p><strong>Country:</strong> {profile.countryName}</p>
              <p><strong>State:</strong> {profile.stateName}</p>
              <p><strong>City:</strong> {profile.cityName}</p>
              <div className="profile-action-buttons">
                <button onClick={() => setIsEditing(true)}>Edit Profile</button>
              </div>
              <div>
                <button onClick={handleDeactivate} className="deactivate-button" id="deactivate-button">
                  Deactivate Account
                </button>
       </div>
            </div>
          )}

          
          
        </div>
       
      
      </div>
    </div>
  );
};

export default Profile;
