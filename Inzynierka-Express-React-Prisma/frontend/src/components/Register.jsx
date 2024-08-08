import React, { useEffect, useState } from 'react';
import './css/Register.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
const Register = () => {

  const [countries, setCountries] = useState([])
  const [states, setStates] = useState([])
  const [cities, setCities] = useState([])
  const [selectedCountry, setSelectedCountry] = useState(1)
  const [selectedState,setSelectedState] = useState(1);
  const [selectedCity,setSelectedCity] = useState(1);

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
  
  

  return (
    <div className="register-container">
      <div className="register-form">
        <h1>Register</h1>
        <form>
          <label htmlFor="username">Login</label>
          <input type="text" id="username" name="username" required />
          
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
          
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" required />
          
          <label htmlForr="country">Country</label>
          <select id="country" name="selectedCountry"
            onChange={e=>{
              setSelectedCountry(e.target.value)
            }}
          >
            {countries.map((item,i)=>(
              <option value={i+1}>{item.name}</option>
            ))}
          </select>
          <label htmlForr="state">State</label>
          <select id="state" name="selectedState"
            onChange={e=>{
              setSelectedState(e.target.value)
            }}
          >
            {states.map((item,i)=>(
              <option value={item.id}>{item.name}</option>
            ))}
          </select>

          <label htmlForr="city">City</label>
          <select id="city" name="selectedCity"
            value={selectedCity}
            onChange={e=>{
              //setSelectedCity(e.target.value)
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
