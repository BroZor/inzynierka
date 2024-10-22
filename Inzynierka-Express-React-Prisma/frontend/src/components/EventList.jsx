import React, { useEffect, useState } from 'react';
import './css/EventList.css';
import { Link, useNavigate } from 'react-router-dom'; // Importujemy useNavigate
import axios from '../api/axios';

const EventList = () => {
  const [interested, setInterested] = useState({});
  const [attending, setAttending] = useState({});
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [viewMode, setViewMode] = useState('all'); 
  const navigate = useNavigate(); // Deklarujemy nawigację
  const [events, setEvents] = useState([]);
  const [uniqueCities,setUniqueCities] = useState([]);
  const [uniqueStates,setUniqueStates] = useState([]);
  const [uniqueCountries,setUniqueCountries] = useState([]);
  /*const events = [
    {
      id: 1,
      name: 'Event 1',
      description: 'Description for Event 1',
      date: '2024-07-20',
      city: 'Lublin',
      country: 'Poland',
      state: 'Lubelskie',
      ticket_cost: 'Free',
      tags: ['#music', '#free'],
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 2,
      name: 'Event 1',
      description: 'Description for Event 1',
      date: '2024-07-20',
      city: 'Lublin',
      country: 'Poland',
      state: 'Lubelskie',
      ticket_cost: 'Free',
      tags: ['#music', '#free'],
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 3,
      name: 'Event 1',
      description: 'Description for Event 1',
      date: '2024-07-20',
      city: 'Lublin',
      country: 'Poland',
      state: 'Lubelskie',
      ticket_cost: 'Free',
      tags: ['#music', '#free'],
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 4,
      name: 'Event 1',
      description: 'Description for Event 1',
      date: '2024-07-20',
      city: 'Lublin',
      country: 'Poland',
      state: 'Lubelskie',
      ticket_cost: 'Free',
      tags: ['#music', '#free'],
      image_path: './public/tlo_home.jpg'
    },
    
  ];*/
  const getEvents = async (_data) =>{
    console.log(_data)
    try{
      const res = await axios.get("http://localhost:3000/events/filter",{
        params: _data
      })
      setEvents(res.data)
      console.log(res.data)
    }
    catch(error){
      console.log(error)
    }
  };

  const setUniques = () =>{
    let yup = [...new Map(events.map(event => [event.city?.name,event.city?.state?.name]).map(item => [item[0],item])).values()];
    let yup2 = [...new Map(events.map(event => [event.state?.name,event.state?.country?.name]).map(item => [item[0],item])).values()];
    setUniqueCountries(events.map(event => event.country?.name).filter((val,ind,self)=> self.indexOf(val) === ind));
    setUniqueStates(yup2);
    setUniqueCities(yup);
    console.log(yup2)
  }

  useEffect(()=>{
    getEvents([{search: ""}])
  },[])
  useEffect(() => {
    if (events.length > 0) { // Check if events array is not empty
      setUniques();
    }
  }, [events]);
  //let yup = events.map(event => event.country?.name)//.filter((val,ind,self)=> self.indexOf(val) === ind)
  //console.log(yup)
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleInterested = (id) => {
    setInterested(prevState => {
      const newInterested = { ...prevState, [id]: !prevState[id] };
      if (newInterested[id]) {
        setAttending(prevState => ({ ...prevState, [id]: false }));
        // Removed the navigation to "MyEvents"
        // navigate('/my-events'); // Przekierowanie do "MyEvents" po zaznaczeniu "Interested"
      }
      return newInterested;
    });
  };

  const handleAttending = (id) => {
    setAttending(prevState => {
      const newAttending = { ...prevState, [id]: !prevState[id] };
      if (newAttending[id]) {
        setInterested(prevState => ({ ...prevState, [id]: false }));
      }
      return newAttending;
    });
  };

  const handleFilterClick = async () => {
    let tags = []
    let searchbar = ''
    if(search){
      searchbar = search.slice(0,search.indexOf("#") !== -1 ? search.indexOf("#"):search.length)
      tags = search.slice(searchbar.length+1, search.length).replace(" ","").split("#").toString()
    }
    console.log(searchbar)
    console.log(tags)
    await getEvents([{search:searchbar,tags:tags}])
  }

  //TODO: handleChangeCity, handleChangeState
  //żeby nie było możliwości wybrania niemożliwych danych np francja, mazowieckie, londyn...
  const handleChangeCountry = (e) =>{
    setSelectedCountry(e.target.value);
    console.log(e.target.value);
  
  }

  return (
    <div className="event-list">
      <div className="filter-container">
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search events by name..."
          className="search-input"
        />

        <select value={selectedCountry} onChange={(e)=>handleChangeCountry(e)} className="filter-select">
          <option value="">Select Country</option>
          {uniqueCountries.map((country, index) => (
            <option key={index} value={country}>{country}</option>
          ))}
        </select>

        <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)} className="filter-select">
          <option value="">Select State/Region</option>
          {uniqueStates.map((state, index) => (
            <option key={index} value={state[0]}>{state[0]}</option>
          ))}
        </select>

        <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="filter-select">
          <option value="">Select City</option>
          {uniqueCities.map((city, index) => (
            <option key={index} value={city[0]}>{city[0]}</option>
          ))}
        </select>
        <input
          type='button'
          onClick={handleFilterClick}
          value='Filter'
        />

        <div className="view-buttons">
          <button className={`view-button ${viewMode === 'all' ? 'active' : ''}`} onClick={() => setViewMode('all')}>All Events</button>
          <button className={`view-button ${viewMode === 'interested' ? 'active' : ''}`} onClick={() => setViewMode('interested')}>Interested</button>
          <button className={`view-button ${viewMode === 'attending' ? 'active' : ''}`} onClick={() => setViewMode('attending')}>Attending</button>
        </div>
      </div>

      <div className="filtered-events">
        {events.map((event) => (
          <div key={event.id} className="event-item" onClick={() => window.location.href = `/event/${event.id}`}>
            <Link to={`/event/${event.id}`}>
              <img src={event.event_image[0]?.image_path} alt={event.name} className="event-image" />
            </Link>
            <h3 className="event-title">{event.name}</h3>
            <p className="event-date">{new Date(event.event_date.date).toLocaleDateString()}</p>
            <p className="event-city">City: {event.city.name}</p>
            <p className="event-country">Country: {event.country.name}</p>
            <p className="event-state">State: {event.state.name}</p>
            <p className="event-cost">Ticket Cost: {event.ticket_cost}</p>

            

            <div className='event-actions'>
              <button
                className={`event-button ${interested[event.id] ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); handleInterested(event.id); }}>
                {interested[event.id] ? 'Not Interested' : 'Interested'}
              </button>

              <button
                className={`event-button ${attending[event.id] ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); handleAttending(event.id); }}>
                {attending[event.id] ? 'Not Attending' : 'Attending'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventList;
