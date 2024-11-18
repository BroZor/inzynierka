import React, { useEffect, useState, useRef } from 'react';
import './css/Register.css';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import Joi from 'joi';

const Register = () => {
  const [firstname, setFirstname] = useState('');
  const [surname, setSurname] = useState('');
  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(''); // Nowy stan na wiadomość sukcesu
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);

  const today = new Date();
  const minBirthdate = new Date(
  today.getFullYear() - 16,
  today.getMonth(),
  today.getDate()
);
  const [errors, setErrors] = useState({});
  const errRef = useRef();
  const navigate = useNavigate(); // Hook do przekierowania

  useEffect(() => {
    const getCountries = async () => {
      try {
        const res = await axios.get('/countries');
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
          const res = await axios.get('/states', {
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
          const res = await axios.get('/cities', {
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

  
  const schema = Joi.object({
    firstname: Joi.string().required().messages({
      'string.empty': 'Firstname is required',
      'string.max' : 'Firstname must be at most 100 characters long'
    }),
    surname: Joi.string().required().messages({
      'string.empty': 'Surname is required',
      'string.max' : 'Firstname must be at most 100 characters long'
    }),
    login: Joi.string().min(5).required().messages({
      'string.empty': 'Login is required',
      'string.min': 'Login must be at least 5 characters long',
      'string.max' : 'Login must be at most 50 characters long'
    }),
    password: Joi.string()
    .min(8)
    .pattern(new RegExp(/[!@#$%^&*(),.?":{}|<>]/))
    .required()
    .messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one special character',
      'string.max' : 'Password must be at most 30 characters long'
    }),
    email: Joi.string().email({ tlds: { allow: false } }).required().messages({
      'string.empty': 'Email is required',
      'string.email': 'Email must be valid',
      'string.max' : 'Email must be at most 255 characters long'
    }),
    name: Joi.string().required().messages({
      'string.empty': 'Name (Username) is required',
      'string.max' : 'Name (Username) must be at most 50 characters long'
    }),
    birthdate: Joi.date()
    .max(minBirthdate)
    .required()
    .messages({
      'date.max': 'You must be at least 16 years old',
      'date.base': 'Birthdate is required',
    })
  });

  const validate = () => {
    const result = schema.validate(
      { firstname, surname, login, password, email, name,birthdate },
      { abortEarly: false }
    );
    if (!result.error) return null;

    const errorData = {};
    result.error.details.forEach((error) => {
      errorData[error.path[0]] = error.message;
    });

    return errorData;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setSuccessMsg(''); // Resetujemy wiadomość o sukcesie
    const errors = validate();
    setErrors(errors || {});
    if (errors) return;

    try {
      const response = await axios.post('/register',
        JSON.stringify({
          firstname,
          surname,
          login,
          password,
          email,
          name,
          birthdate,
          Country_id: selectedCountry,
          City_id: selectedCity,
          State_id: selectedState,
        }),
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        }
      );
      console.log(JSON.stringify(response?.data));

      
      setSuccessMsg('Registration successful! Redirecting to login page...');
      
      
      setTimeout(() => {
        navigate('/login');
      }, 1000);

    } catch (err) {
      if (!err?.response) {
        setErrMsg('No server response');
      } else if (err.response?.status === 400) {
        setErrMsg(err.response.data || 'Invalid request');
      } else if (err.response?.status === 401) {
        setErrMsg('Unauthorized');
      } else if (err.response?.status === 409) {
        setErrMsg('Username or email already exists');
      } else {
        setErrMsg('Registration failed');
      }
      
    }
  };
  const handleChangeCountry = (e) => {
    const newCountry = e.target.value;
    setSelectedCountry(newCountry);
  
    if (newCountry) {
      const validStates = uniqueStates.filter((state) => state[1] === newCountry);
      if (validStates.length > 0) {
        const newState = validStates[0][0];
        setSelectedState(newState);
  
        const validCities = uniqueCities.filter((city) => city[1] === newState);
        if (validCities.length > 0) {
          setSelectedCity(validCities[0][0]);
        } else {
          setSelectedCity('');
        }
      } else {
        setSelectedState('');
        setSelectedCity('');
      }
    } else {
      setSelectedState('');
      setSelectedCity('');
    }
  };
  
  const handleChangeState = (e) => {
    const newState = e.target.value;
    setSelectedState(newState);
  
    if (newState) {
      const validCities = uniqueCities.filter((city) => city[1] === newState);
      if (validCities.length > 0) {
        setSelectedCity(validCities[0][0]);

        const validCountries = uniqueStates.filter((state) => state[0] === newState);
        if (validCountries.length > 0) {
          setSelectedCountry(validCountries[0][1]);
        } else {
          setSelectedCountry('');
        }
      } else {
        setSelectedCity('');
      }
    } else {
      setSelectedCity('');
      setSelectedCountry('');
    }
  };
  
  const handleChangeCity = (e) => {
    const newCity = e.target.value;
    if (newCity){
      setSelectedCity(newCity);
      const validStates = uniqueCities.filter((city) => city[0] === newCity);
      if (validStates.length > 0) {
        const newState = validStates[0][1];
        setSelectedState(newState);
  
        const validCountries = uniqueStates.filter((state) => state[0] === newState);
        if (validCountries.length > 0) {
          setSelectedCountry(validCountries[0][1]);
        } else {
          setSelectedCountry('');
        }
      } else {
        setSelectedState('');
        setSelectedCountry('');
      }
    }
    else{
      setSelectedCity('');
      setSelectedCountry('');
      setSelectedState('');
    }
  };

  return (
    <div className="register-container">
      <div className="register-form">
        <h1>Register</h1>
        {errMsg && <p ref={errRef} className="errmsg">{errMsg}</p>}
        {successMsg && <p className="successmsg">{successMsg}</p>} {/* Komunikat sukcesu */}
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="firstname">First Name*</label>
          <input
            type="text"
            id="firstname"
            name="firstname"
            onChange={(e) => setFirstname(e.target.value)}
            required
          />
          {errors.firstname && <p className="error">{errors.firstname}</p>}

          <label htmlFor="surname">Surname*</label>
          <input
            type="text"
            id="surname"
            name="surname"
            onChange={(e) => setSurname(e.target.value)}
            required
          />
          {errors.surname && <p className="error">{errors.surname}</p>}

          <label htmlFor="login">Login*</label>
          <input
            type="text"
            id="login"
            name="login"
            onChange={(e) => setLogin(e.target.value)}
            required
          />
          {errors.login && <p className="error">{errors.login}</p>}

          <label htmlFor="email">Email*</label>
          <input
            type="email"
            id="email"
            name="email"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {errors.email && <p className="error">{errors.email}</p>}

          <label htmlFor="password">Password*</label>
          <input
            type="password"
            id="password"
            name="password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {errors.password && <p className="error">{errors.password}</p>}

          <label htmlFor="name">Username*</label>
          <input
            type="text"
            id="name"
            name="name"
            onChange={(e) => setName(e.target.value)}
            required
          />
          {errors.name && <p className="error">{errors.name}</p>}

          <label htmlFor="birthdate">Birthdate*</label>
          <input
            type="date"
            id="birthdate"
            name="birthdate"
            onChange={(e) => setBirthdate(e.target.value)}
            
          />
           {errors.birthdate && <p className="error">{errors.birthdate}</p>}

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

          <button type="submit">Register</button>
        </form>
        <p className="register-link">
          Do have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
