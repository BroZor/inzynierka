import React, { useState } from 'react';
import './css/EventList.css';
import { Link } from 'react-router-dom';

const EventList = () => {
  const [interested, setInterested] = useState({});
  const [attending, setAttending] = useState({});
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('');
  const [filterValue, setFilterValue] = useState('');
  const [viewMode, setViewMode] = useState('all'); // New state to manage view mode

  const events = [
    {
      id: 1,
      name: 'Event 1',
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
      date: '2024-08-15',
      city: 'Warsaw',
      country: 'Poland',
      state: 'Mazowieckie',
      ticket_cost: '$50',
      tags: ['#art', '#paid'],
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 3,
      name: 'Event 3',
      date: '2024-07-21',
      city: 'Chdkc',
      country: 'Poland',
      state: 'Lubelskie',
      ticket_cost: 'Free',
      tags: ['#music', '#free'],
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 4,
      name: 'Event 4',
      date: '2024-08-16',
      city: 'Warsaw',
      country: 'Poland',
      state: 'Mazowieckie',
      ticket_cost: '$50',
      tags: ['#art', '#paid'],
      image_path: './public/tlo_home.jpg'
    },
  ];

  const filterEvents = () => {
    let filtered = events.filter(event => {
      const matchesSearch = event.name.toLowerCase().includes(search.toLowerCase());

      const matchesFilters = filters.every(filter => {
        const eventValue = event[filter.key]?.toString().toLowerCase();
        return eventValue && eventValue.includes(filter.value.toLowerCase());
      });

      if (viewMode === 'interested') {
        return matchesSearch && matchesFilters && interested[event.id];
      }

      if (viewMode === 'attending') {
        return matchesSearch && matchesFilters && attending[event.id];
      }

      return matchesSearch && matchesFilters;
    });

    return filtered;
  };

  const handleInterested = (id) => {
    setInterested(prevState => {
      const newAttending = { ...attending };
      if (attending[id]) {
        delete newAttending[id];
        setAttending(newAttending);
      }
      return { ...prevState, [id]: !prevState[id] };
    });
  };

  const handleAttending = (id) => {
    setAttending(prevState => {
      const newInterested = { ...interested };
      if (interested[id]) {
        delete newInterested[id];
        setInterested(newInterested);
      }
      return { ...prevState, [id]: !prevState[id] };
    });
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleFilterChange = (e) => {
    setSelectedFilter(e.target.value);
  };

  const handleFilterValueChange = (e) => {
    setFilterValue(e.target.value);
  };

  const addFilter = () => {
    if (selectedFilter && filterValue) {
      setFilters([...filters, { key: selectedFilter, value: filterValue }]);
      setFilterValue('');
    }
  };

  const removeFilter = (index) => {
    setFilters(filters.filter((_, i) => i !== index));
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

        <select value={selectedFilter} onChange={handleFilterChange} className="filter-select">
          <option value="">Select Filter</option>
          <option value="country">Country</option>
          <option value="state">State/Region</option>
          <option value="city">City</option>
          <option value="ticket_cost">Ticket Cost</option>
          <option value="tags">Tags</option>
        </select>

        {selectedFilter && (
          <input
            type="text"
            value={filterValue}
            onChange={handleFilterValueChange}
            placeholder={`Search by ${selectedFilter}...`}
            className="filter-input"
          />
        )}

        <button onClick={addFilter} className="add-filter-button">Add Filter</button>
      </div>

      <div className="active-filters">
        {filters.map((filter, index) => (
          <div key={index} className="filter-tag">
            {filter.key}: {filter.value}
            <button onClick={() => removeFilter(index)} className="remove-filter-button">x</button>
          </div>
        ))}
      </div>

      <div className="view-buttons">
        <button onClick={() => setViewMode('all')} className={`view-button ${viewMode === 'all' ? 'active' : ''}`}>
          All Events
        </button>
        <button onClick={() => setViewMode('interested')} className={`view-button ${viewMode === 'interested' ? 'active' : ''}`}>
          Interested Events
        </button>
        <button onClick={() => setViewMode('attending')} className={`view-button ${viewMode === 'attending' ? 'active' : ''}`}>
          Attending Events
        </button>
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
                <span key={index} className="event-tag">Tag: {tag}</span>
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
