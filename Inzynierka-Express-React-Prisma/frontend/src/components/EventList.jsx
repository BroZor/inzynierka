import React, { useState } from 'react';
import './css/EventList.css';
import { Link } from 'react-router-dom';

const EventList = () => {

  const[interested,setInterested]=useState({});
  const[attending,setAttending]=useState({});
  const[search, setSearch]=useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const[selectedCategory,setSelectedCategory]=useState('')



  const events = [
    {
      id: 1,
      name: 'Event 1',
      date: '2024-07-20',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 2,
      name: 'Event 2',
      date: '2024-08-15',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 3,
      name: 'Event 3',
      date: '2024-09-10',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 4,
      name: 'Event 4',
      date: '2024-10-05',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 5,
      name: 'Event 5',
      date: '2024-11-20',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 6,
      name: 'Event 6',
      date: '2024-12-25',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 7,
      name: 'Event 7',
      date: '2025-01-15',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 8,
      name: 'Event 8',
      date: '2025-02-20',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
    {
      id: 9,
      name: 'Event 9',
      date: '2025-03-30',
      city: 'Lublin',
      image_path: './public/tlo_home.jpg'
    },
  ];



  const filterEvents = () => {
    return events.filter(event => {
      const matchesSearch = event.name.toLowerCase().includes(search.toLowerCase());
      const matchesCity = selectedCity ? event.city === selectedCity : true;
      const matchesCategory = selectedCategory ? event.category === selectedCategory : true;
      return matchesSearch && matchesCity && matchesCategory;
    });
  };


const handleInterested=(id)=>{
  setInterested(prevState=>({
    ...prevState,[id]:!prevState[id]
  }))
}
const handleAttending = (id) => {
  setAttending(prevState => ({
    ...prevState,
    [id]: !prevState[id]
  }));
};


const handleSearchChange = (e) => {
  setSearch(e.target.value);
};

const handleCityChange = (e) => {
  setSelectedCity(e.target.value);
};

const handleCategoryChange = (e) => {
  setSelectedCategory(e.target.value);
};


return (
  <div className="event-list">
    {/* Filtry */}
    <input
      type="text"
      value={search}
      onChange={handleSearchChange}
      placeholder="Search events..."
      className="search-input"
    />

    <div className="filter-container">
      <select value={selectedCity} onChange={handleCityChange} className="filter-select">
        <option value="">All Cities</option>
        <option value="Lublin">Lublin</option>
        <option value="Warsaw">Warsaw</option>
        {/* Dodaj więcej miast */}
      </select>

      <select value={selectedCategory} onChange={handleCategoryChange} className="filter-select">
        <option value="">All Categories</option>
        <option value="Music">Music</option>
        <option value="Sports">Sports</option>
        <option value="Art">Art</option>
        {/* Dodaj więcej kategorii */}
      </select>
    </div>

    {/* Lista wydarzeń */}
    <div className="filtered-events">
      {filterEvents().map((event) => (
        <div key={event.id} className="event-item">
          <Link to={`/event/${event.id}`}>
            <img src={event.image_path} alt={event.name} className="event-image" />
          </Link>
          <h3 className="event-title">{event.name}</h3>
          <p className="event-date">{new Date(event.date).toLocaleDateString()}</p>
          <p className="event-city">{event.city}</p>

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