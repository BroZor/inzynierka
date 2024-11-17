import { useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import './css/Profile.css';
import defaultProfilePicture from '../assets/images.jpg'; 
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useLogout from '../hooks/useLogout';

import axios from '../api/axios';

const Profile = () => {
  const axiosPrivate = useAxiosPrivate();
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const navigate = useNavigate();
  const logout = useLogout();
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [ErrMsg, setErrMsg] = useState('');

  //password change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
//deactivate account
const [isConfirmingDeactivation, setIsConfirmingDeactivation] = useState(false);
const [confirmationLogin, setConfirmationLogin] = useState('');
const [deactivationMsg, setDeactivationMsg] = useState('');

const availablePictures = [
  '/public/profile-picture-1.png',
  '/public/profile-picture-2.png',
  '/public/profile-picture-3.png',
  '/public/profile-picture-4.png',
];
const handlePictureSelect = (picture) => {
  setSelectedPicture(picture);
};
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    login: '',
    firstname: '',
    surname: '',
    birthdate: '',
    countryName: '',
    stateName: '',
    cityName: '',
    cityId:'',
    countryId:'',
    stateId:'',
    picture:'',
  });
  const [isEditing, setIsEditing] = useState(false);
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
    const getProfile = async () => {
      try {
        const response = await axiosPrivate.get('/profile-data');
        const userProfile = response.data;
        setProfile(userProfile); 
        setSelectedCountry(userProfile.countryId);
        setSelectedState(userProfile.stateId);
        setSelectedCity(userProfile.cityId);
        setProfile(prevProfile => ({
          ...prevProfile,
          countryName: userProfile.country_name || '',
          stateName: userProfile.state_name || '',
          cityName: userProfile.city_name || ''
        }));
      } catch (err) {
        console.error(err);
      }
    };
    getProfile();
  }, [axiosPrivate]);
  const handleConfirmDeactivation = async () => {
    if (confirmationLogin !== profile.login) {
      setDeactivationMsg('Entered login does not match your current login.');
      return;
    }
  
    try {
      const response = await axiosPrivate.post('/deactivate-account');
      if (response.status === 200) {
        setDeactivationMsg('Account has been deactivated successfully.');
        setIsConfirmingDeactivation(false);
        await logout();
        console.log('Account deactivated');
        navigate('/');
        
      }

    } catch (error) {
      setDeactivationMsg('Failed to deactivate account. Please try again later.');
    }
  };
  const handleChangePassword = async () => {
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg("Passwords do not match");
      return;
    }
  
    try {
      const response = await axiosPrivate.post('/change-password', {
        oldPassword,
        newPassword,
      });
      
      if (response.status === 200) {
        setPasswordMsg("Password updated successfully");
        setOldPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      }
    } catch (error) {
      setPasswordMsg(error.response?.data?.message || "Failed to update password");
    }
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };
  const handleCancel = () => {
    setIsEditing(false);
  
  };

  const handleSave = async () => {
    setIsEditing(false);
    console.log(selectedCity);
    const updatedProfile = {
      firstname: profile.firstname,
      surname: profile.surname,
      birthdate: profile.birthdate,
      countryId: selectedCountry,
      stateId: selectedState,
      cityId: selectedCity,
      picture: profile.picture,
    };

    try {
      const response = await axiosPrivate.post('/update-profile-data', updatedProfile);
      
      if (response.status === 200) {
        alert('Profile updated successfully!');
        setProfile(response.data); 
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

               {/* Wybór obrazka */}
               <div className="profile-picture-selection">
  <h4>You can select your profile picture:</h4>
  <div className="pictures-grid">
    {availablePictures.map((picture, index) => (
      <img
        key={index}
        src={picture}
        alt={`Profile option ${index + 1}`}
        className={`profile-option ${
          profile.picture === picture ? 'selected' : ''
        }`}
        onClick={() => setProfile({ ...profile, picture })}
      />
    ))}
  </div>
</div>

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
            value={selectedCountry}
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
            value={selectedState}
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
              <img 
                src={profile.picture || "/public/profile-picture-2.png"} 
                alt="Profile" 
                className="profile-picture" 
              />
              <p><strong>Login:</strong> {profile.login}</p>
              <p><strong>Username:</strong> {profile.name}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>First Name:</strong> {profile.firstname}</p>
              <p><strong>Last Name:</strong> {profile.surname}</p>
              <p><strong>Birthdate:</strong> {profile.birthdate}</p>
              <p><strong>Country:</strong> {profile.countryName}</p>
              <p><strong>State:</strong> {profile.stateName}</p>
              <p><strong>City:</strong> {profile.cityName}</p>
              <div className="profile-action-buttons">
              {isChangingPassword ? <div></div> :  <button onClick={() => setIsEditing(true)}>Edit Profile</button>}

              {isChangingPassword ? <div></div> :  <button onClick={() => setIsChangingPassword((prev) => !prev)}>
                Change Password
              </button>}
               </div>
              <div>
              {isChangingPassword && (
  <div className="profile-edit">
    <h3>Change Password</h3>
    <label>
      <strong>Old Password:</strong>
      <input
        type="password"
        value={oldPassword}
        onChange={(e) => setOldPassword(e.target.value)}
      />
    </label>
    <label>
      <strong>New Password:</strong>
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
    </label>
    <label>
      <strong>Confirm New Password:</strong>
      <input
        type="password"
        value={confirmNewPassword}
        onChange={(e) => setConfirmNewPassword(e.target.value)}
      />
    </label>
    <div className="profile-action-buttons">
    <button onClick={handleChangePassword}>Save New Password</button>
    <button onClick={() => setIsChangingPassword(false)}>Cancel</button>

  
    </div>
    {passwordMsg && <p>{passwordMsg}</p>}
  </div>
)}
{isChangingPassword ? (
  <div></div>
) : (
  !isConfirmingDeactivation ? (
    <button onClick={() => setIsConfirmingDeactivation(true)} className="deactivate-button">
      Deactivate Account
    </button>
  ) : (
    <div className="profile-edit">
      <h3 id="deactivation-header">Confirm Account Deactivation</h3>

      <label>
        <strong>Enter your login to confirm:</strong>
        <input
          type="text"
          value={confirmationLogin}
          onChange={(e) => setConfirmationLogin(e.target.value)}
        />
      </label>
      <div className="profile-action-buttons">
        <button onClick={handleConfirmDeactivation}>Confirm</button>
        <button onClick={() => {
          setIsConfirmingDeactivation(false);
          setConfirmationLogin('');
          setDeactivationMsg('');
        }}>
          Cancel
        </button>
      </div>
      {deactivationMsg && <p>{deactivationMsg}</p>}
    </div>
  )
)}

                </div>
            </div>
          )}

          
          
        </div>
       
      
      </div>
    </div>
  );
};

export default Profile;
