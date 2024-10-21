import React, { useEffect, useState } from 'react';
import './css/EventList.css';
import { Link } from 'react-router-dom';

const EventList = () => {
  const [interested, setInterested] = useState({});
  const [attending, setAttending] = useState({});
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [startDate, setStartDate] = useState(''); // Data początkowa
  const [endDate, setEndDate] = useState(''); // Data końcowa
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [isFree, setIsFree] = useState(false);
  const [viewMode, setViewMode] = useState('all');
  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);

  // Fetch categories and topics
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories');
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };

    const fetchTopics = async () => {
      try {
        const response = await fetch('/api/topics');
        const data = await response.json();
        setTopics(data);
      } catch (error) {
        console.error('Failed to fetch topics:', error);
      }
    };

    fetchCategories();
    fetchTopics();
  }, []);

  // Sample events data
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
      name: 'Event 2',
      description: 'Description for Event 2',
      date: '2024-07-21',
      city: 'Kraków',
      country: 'Poland',
      state: 'Małopolskie',
      ticket_cost: 'Free',
      tags: ['#art', '#free'],
      image_path: './public/tlo_home.jpg'
    },
    // Add more sample events as needed
  ];

  const uniqueCountries = [...new Set(events.map(event => event.country))];
  const uniqueStates = [...new Set(events.map(event => event.state))];
  const uniqueCities = [...new Set(events.map(event => event.city))];
  const uniqueCategories = categories.map(category => category.name);
  const uniqueTopics = topics.map(topic => topic.name);

  const filterEvents = () => {
    return events.filter(event => {
      const matchesSearch = event.name.toLowerCase().includes(search.toLowerCase());
      const matchesCountry = selectedCountry ? event.country === selectedCountry : true;
      const matchesState = selectedState ? event.state === selectedState : true;
      const matchesCity = selectedCity ? event.city === selectedCity : true;
      const matchesStartDate = startDate ? new Date(event.date) >= new Date(startDate) : true; // Filter by start date
      const matchesEndDate = endDate ? new Date(event.date) <= new Date(endDate) : true; // Filter by end date
      const matchesCategories = selectedCategories.length ? selectedCategories.some(cat => event.tags.includes(cat)) : true;
      const matchesTopics = selectedTopics.length ? selectedTopics.some(topic => event.tags.includes(topic)) : true;
      const matchesFree = isFree ? event.ticket_cost === 'Free' : true;

      return (
        matchesSearch &&
        matchesCountry &&
        matchesState &&
        matchesCity &&
        matchesStartDate &&
        matchesEndDate &&
        matchesCategories &&
        matchesTopics &&
        matchesFree
      );
    }).filter(event => {
      // Filter based on view mode
      if (viewMode === 'interested') {
        return interested[event.id];
      } else if (viewMode === 'attending') {
        return attending[event.id];
      }
      return true; // return all events if 'all' is selected
    });
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleCategoryChange = (e) => {
    const { value, checked } = e.target;
    setSelectedCategories(prev =>
      checked ? [...prev, value] : prev.filter(cat => cat !== value)
    );
  };

  const handleTopicChange = (e) => {
    const { value, checked } = e.target;
    setSelectedTopics(prev =>
      checked ? [...prev, value] : prev.filter(topic => topic !== value)
    );
  };

  const handleInterested = (id) => {
    setInterested(prev => {
      const newState = !prev[id]; // Toggle current state
      // Uncheck attending if interested is checked
      if (newState) {
        setAttending(prev => ({ ...prev, [id]: false }));
      }
      return { ...prev, [id]: newState }; // Return updated state
    });
  };

  const handleAttending = (id) => {
    setAttending(prev => {
      const newState = !prev[id]; // Toggle current state
      // Uncheck interested if attending is checked
      if (newState) {
        setInterested(prev => ({ ...prev, [id]: false }));
      }
      return { ...prev, [id]: newState }; // Return updated state
    });
  };

  return (
    <div className="event-list">
      <div className="filter-container">
        {/* Search input */}
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search events by name..."
          className="search-input"
        />

        <div className="filter-row">
          <select 
            value={selectedCountry} 
            onChange={(e) => setSelectedCountry(e.target.value)} 
            className="filter-select">
            <option value="">Country</option>
            {uniqueCountries.map((country, index) => (
              <option 
                key={index} 
                value={country} 
                style={{ backgroundColor: selectedCountry === country ? '#e0e0e0' : 'transparent' }}>
                {country}
              </option>
            ))}
          </select>

          <select 
            value={selectedState} 
            onChange={(e) => setSelectedState(e.target.value)} 
            className="filter-select">
            <option value="">State/Region</option>
            {uniqueStates.map((state, index) => (
              <option 
                key={index} 
                value={state} 
                style={{ backgroundColor: selectedState === state ? '#e0e0e0' : 'transparent' }}>
                {state}
              </option>
            ))}
          </select>

          <select 
            value={selectedCity} 
            onChange={(e) => setSelectedCity(e.target.value)} 
            className="filter-select">
            <option value="">City</option>
            {uniqueCities.map((city, index) => (
              <option 
                key={index} 
                value={city} 
                style={{ backgroundColor: selectedCity === city ? '#e0e0e0' : 'transparent' }}>
                {city}
              </option>
            ))}
          </select>

          <input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
            className="filter-date" 
            placeholder="Start Date"
          />
          <input 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)} 
            className="filter-date" 
            placeholder="End Date"
          />
        </div>

        <div className="filter-row">
          <div className="multi-select">
            <span>Categories:</span>
            {uniqueCategories.map((category, index) => (
              <label key={index}>
                <input
                  type="checkbox"
                  value={category}
                  onChange={handleCategoryChange}
                  checked={selectedCategories.includes(category)}
                />
                {category}
              </label>
            ))}
          </div>

          <div className="multi-select">
            <span>Topics:</span>
            {uniqueTopics.map((topic, index) => (
              <label key={index}>
                <input
                  type="checkbox"
                  value={topic}
                  onChange={handleTopicChange}
                  checked={selectedTopics.includes(topic)}
                />
                {topic}
              </label>
            ))}
          </div>
        </div>

        <div className="view-buttons">
          <button 
            className={`view-button ${viewMode === 'all' ? 'active' : ''}`} 
            onClick={() => setViewMode('all')}
          >
            All Events
          </button>
          <button 
            className={`view-button ${viewMode === 'interested' ? 'active' : ''}`} 
            onClick={() => setViewMode('interested')}
          >
            Interested
          </button>
          <button 
            className={`view-button ${viewMode === 'attending' ? 'active' : ''}`} 
            onClick={() => setViewMode('attending')}
          >
            Attending
          </button>
        </div>

        <div className="checkbox-free">
          <label>
            <input 
              type="checkbox" 
              checked={isFree} 
              onChange={(e) => setIsFree(e.target.checked)} 
            />
            Free events only
          </label>
        </div>

        {/* Display selected filters */}
        <div className="active-filters">
          <h4>Active Filters:</h4>
          {selectedCountry && <span>Country: <strong>{selectedCountry}</strong></span>}
          {selectedState && <span>State: <strong>{selectedState}</strong></span>}
          {selectedCity && <span>City: <strong>{selectedCity}</strong></span>}
          {startDate && <span>Start Date: <strong>{startDate}</strong></span>}
          {endDate && <span>End Date: <strong>{endDate}</strong></span>}
          {selectedCategories.length > 0 && <span>Categories: <strong>{selectedCategories.join(', ')}</strong></span>}
          {selectedTopics.length > 0 && <span>Topics: <strong>{selectedTopics.join(', ')}</strong></span>}
          {isFree && <span>Filter: <strong>Free events only</strong></span>}
        </div>
      </div>

      <div className="filtered-events">
        {filterEvents().map((event) => (
          <div key={event.id} className="event-item">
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
                <span key={index} className="event-tag">{tag}</span>
              ))}
            </div>

            <div className='event-actions'>
              <button
                className={`event-button ${interested[event.id] ? 'active' : ''}`}
                onClick={() => handleInterested(event.id)}>
                {interested[event.id] ? 'Not Interested' : 'Interested'}
              </button>

              <button
                className={`event-button ${attending[event.id] ? 'active' : ''}`}
                onClick={() => handleAttending(event.id)}>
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
