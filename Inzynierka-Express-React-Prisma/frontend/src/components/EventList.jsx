import React, { useState } from 'react';
import './css/EventList.css';
import { Link, useNavigate } from 'react-router-dom'; // Importujemy useNavigate

const EventList = () => {
  const [interested, setInterested] = useState({});
  const [attending, setAttending] = useState({});
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [viewMode, setViewMode] = useState('all'); 
  const navigate = useNavigate(); // Deklarujemy nawigację
  
  const events = [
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
    
  ];

  const uniqueCountries = [...new Set(events.map(event => event.country))];
  const uniqueStates = [...new Set(events.map(event => event.state))];
  const uniqueCities = [...new Set(events.map(event => event.city))];

  const filterEvents = () => {
    return events.filter(event => {
      const matchesSearch = event.name.toLowerCase().includes(search.toLowerCase());
      const matchesCountry = selectedCountry ? event.country === selectedCountry : true;
      const matchesState = selectedState ? event.state === selectedState : true;
      const matchesCity = selectedCity ? event.city === selectedCity : true;

      const isInterested = interested[event.id] || false;
      const isAttending = attending[event.id] || false;

      if (viewMode === 'interested') {
        return matchesSearch && matchesCountry && matchesState && matchesCity && isInterested;
      } else if (viewMode === 'attending') {
        return matchesSearch && matchesCountry && matchesState && matchesCity && isAttending;
      }

      return matchesSearch && matchesCountry && matchesState && matchesCity;
    });
  };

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

        <select value={selectedCountry} onChange={(e) => setSelectedCountry(e.target.value)} className="filter-select">
          <option value="">Select Country</option>
          {uniqueCountries.map((country, index) => (
            <option key={index} value={country}>{country}</option>
          ))}
        </select>

        <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)} className="filter-select">
          <option value="">Select State/Region</option>
          {uniqueStates.map((state, index) => (
            <option key={index} value={state}>{state}</option>
          ))}
        </select>

        <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="filter-select">
          <option value="">Select City</option>
          {uniqueCities.map((city, index) => (
            <option key={index} value={city}>{city}</option>
          ))}
        </select>

        <div className="view-buttons">
          <button className={`view-button ${viewMode === 'all' ? 'active' : ''}`} onClick={() => setViewMode('all')}>All Events</button>
          <button className={`view-button ${viewMode === 'interested' ? 'active' : ''}`} onClick={() => setViewMode('interested')}>Interested</button>
          <button className={`view-button ${viewMode === 'attending' ? 'active' : ''}`} onClick={() => setViewMode('attending')}>Attending</button>
        </div>
      </div>

      <div className="filtered-events">
        {filterEvents().map((event) => (
          <div key={event.id} className="event-item" onClick={() => window.location.href = `/event/${event.id}`}>
            <Link to={`/event/${event.id}`}>
              <img src={event.image_path} alt={event.name} className="event-image" />
            </Link>
            <h3 className="event-title">{event.name}</h3>
            <p className="event-date">{new Date(event.date).toLocaleDateString()}</p>
            <p className="event-city">City: {event.city}</p>
            <p className="event-country">Country: {event.country}</p>
            <p className="event-state">State: {event.state}</p>
            <p className="event-cost">Ticket Cost: {event.ticket_cost}</p>

            <div className="event-tags">
              {event.tags.map((tag, index) => (
                <span key={index} className="event-tag"> {tag}</span>
              ))}
            </div>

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
