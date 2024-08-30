import React, { useEffect, useState } from 'react';
import './css/Register.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
const Register = () => {
   //pola formularza
   const [name,setName] = useState();
   const [surname,setSurname] = useState();
   const [login,setLogin] = useState();
   const [email,setEmail] = useState();
   const [password, setPassword] = useState();
   const [username, setUsername] = useState();
   const [birthdate, setBirthdate] = useState();
  const [errMsg,setErrMsg] = useState();
  const [countries, setCountries] = useState([])
  const [states, setStates] = useState([])
  const [cities, setCities] = useState([])
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [selectedState,setSelectedState] = useState(null);
  const [selectedCity,setSelectedCity] = useState(null);
  
 



  
  
  useEffect(()=>{
    const getCountries = async () =>{
      try{
        const res = await axios.get('http://localhost:3000/countries')
        setCountries(res.data)
        
      }catch(error){
        console.error("couldn't get countries: ",error);
      }
    } 
    getCountries();
  },[]);
  
  useEffect(()=>{
    const getStates = async () => {
      if(selectedCountry){
        try{
          const res = await axios.get('http://localhost:3000/states',
            {params:{
              country: selectedCountry
            }}
          )
          setStates(res.data)
        }catch(error){
          console.error("couldn't get states: ",error);
        }
      }
    }
    getStates();
  },[selectedCountry]);
  useEffect(()=>{
    const getCities = async () => {
      if(selectedState){
        try{
          const res = await axios.get('http://localhost:3000/cities',
            {params:{
              state: selectedState
            }}
          )
          setCities(res.data)
        }catch(error){
          console.error("couldn't get cities: ",error);
        }
      }
    }
    getCities();
  },[selectedState]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    /* //walidacja
    const errors = validate();
    setErrors(errors || {});
    if (errors) return;
    */
   try{
      const response = await axios.post('http://localhost:3000/register', 
        JSON.stringify({name,surname,login,password,email,username,birthdate,selectedCountry,selectedState,selectedCity}),
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true
        }
      );
      console.log(JSON.stringify(response?.data));
   }catch(err){
    if (!err?.response) {
      setErrMsg('No server response');
    } else if (err.response?.status === 400) {
      setErrMsg('Missing username or password');
    } else if (err.response?.status === 401) {
      setErrMsg('Unauthorized');
    } else {
      setErrMsg('Register failed');
    }
   }

  }


  return (
    <div className="register-container">
      <div className="register-form">
        <h1>Register</h1>
        <form onSubmit={handleSubmit} >
          <label htmlFor='name'>Name*</label>
          <input type="text" id="name" name="name"
           onChange={e=> {setName(e.target.value)}}
            required />

          <label htmlFor='surname'>Surname*</label>
          <input type="text" id="surname" name="surname" 
           onChange={e=> {setSurname(e.target.value)}}
           required />

          <label htmlFor="login">Login*</label>
          <input type="text" id="login" name="login"
            onChange={e=> {setLogin(e.target.value)}}
             required />
          
          <label htmlFor="email">Email*</label>
          <input type="email" id="email" name="email" 
            onChange={e=> {setEmail(e.target.value)}}
            required />
          
          <label htmlFor="password">Password*</label>
          <input type="password" id="password" name="password" 
            onChange={e=> {setPassword(e.target.value)}}
            required />
          
          <label htmlFor="username">Username*</label>
          <input type="text" id="username" name="username" 
           onChange={e=> {setUsername(e.target.value)}}
           required 
         />

          <label htmlFor="birthdate">Birthdate*</label>
          <input type="date" id="birthdate" name="birthdate" 
           onChange={e=>{
            setBirthdate(e.target.value)
          }}
          required />

          <label htmlFor="country">Country</label>
          <select id="country" name="selectedCountry"
            onChange={e=>{
              setSelectedCountry(e.target.value)
            }}
          >
            {countries.map((item,i)=>(
              <option value={i+1}>{item.name}</option>
            ))}
          </select>
          <label htmlFor="state">State</label>
          <select id="state" name="selectedState"
            onChange={e=>{
              setSelectedState(e.target.value)
            }}
          >
            {states.map((item,i)=>(
              <option value={item.id}>{item.name}</option>
            ))}
          </select>

          <label htmlFor="city">City</label>
          <select id="city" name="selectedCity"
            value={selectedCity}
            onChange={e=>{
              setSelectedCity(e.target.value)
              console.log(selectedCity)
            }}
          >
            {cities.map((item,i)=>(
              <option value={item.id}>{item.name}</option>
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
}

export default Register;
