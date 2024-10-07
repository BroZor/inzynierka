
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/MyEvents.css';

const MyEvents = () => {
  const navigate = useNavigate(); 
  const [events, setEvents] = useState([
    { id: 1, title: 'Concert in the Park', date: '2024-10-01', city: 'New York', cost: 20, tags: ['Music', 'Outdoor'] },
    { id: 2, title: 'Art Gallery Opening', date: '2024-10-05', city: 'Los Angeles', cost: 15, tags: ['Art', 'Gallery'] },
    { id: 3, title: 'Tech Conference', date: '2024-11-01', city: 'San Francisco', cost: 150, tags: ['Technology', 'Networking'] },
    { id: 4, title: 'Food Festival', date: '2024-11-10', city: 'Chicago', cost: 10, tags: ['Food', 'Festival'] },
  ]);

  const [filter, setFilter] = useState('all');
  const [editMode, setEditMode] = useState(null);
  const [formData, setFormData] = useState({ title: '', date: '', city: '', cost: '', tags: [] });

  const filteredEvents = events.filter(event => {
    if (filter === 'upcoming') return new Date(event.date) >= new Date();
    if (filter === 'past') return new Date(event.date) < new Date();
    return true;
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  
  const handleEdit = (event) => {
    setEditMode(event.id);
    setFormData({ ...event });
    navigate(`/edit-event/${event.id}`); // Przekierowanie do strony edycji
  };

  const handleSave = () => {
    setEvents(prevEvents =>
      prevEvents.map(event =>
        event.id === editMode ? { ...event, ...formData } : event
      )
    );
    setEditMode(null);
  };

  const handleDelete = (id) => {
    setEvents(prevEvents => prevEvents.filter(event => event.id !== id));
  };

  return (
    <div className="my-events">
      <h1>My Events</h1>
      <div className="filter-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search events..."
          onChange={(e) => {
            const searchValue = e.target.value.toLowerCase();
            const filtered = events.filter(event => 
              event.title.toLowerCase().includes(searchValue)
            );
            setEvents(filtered);
          }}
        />
        <select className="filter-select" onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Events</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      </div>
      <div className="view-buttons">
        <button className="view-button">Grid View</button>
        <button className="view-button active">List View</button>
      </div>
      <div className="filtered-events">
        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => (
            <div key={event.id} className="event-item">
              <img src="path/to/image.jpg" alt="Event" className="event-image" />
              {editMode === event.id ? (
                <div>
                  <input 
                    type="text" 
                    name="title" 
                    value={formData.title} 
                    onChange={handleChange} 
                    placeholder="Event Title"
                  />
                  <input 
                    type="date" 
                    name="date" 
                    value={formData.date} 
                    onChange={handleChange} 
                  />
                  <input 
                    type="text" 
                    name="city" 
                    value={formData.city} 
                    onChange={handleChange} 
                    placeholder="City"
                  />
                  <input 
                    type="number" 
                    name="cost" 
                    value={formData.cost} 
                    onChange={handleChange} 
                    placeholder="Cost"
                  />
                  <div className="event-actions">
                    <button className="event-button" onClick={handleSave}>Save</button>
                    <button className="event-button" onClick={() => setEditMode(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="event-title">{event.title}</h2>
                  <p className="event-date">Date: {event.date}</p>
                  <p className="event-city">City: {event.city}</p>
                  <p className="event-cost">Cost: ${event.cost}</p>
                  <div className="event-actions">
                    <button className="event-button" onClick={() => handleEdit(event)}>Edit</button>
                    <button className="event-button" onClick={() => handleDelete(event.id)}>Delete</button>
                  </div>
                  <div className="event-tags">
                    {event.tags.map((tag, index) => (
                      <span key={index} className="event-tag">{tag}</span>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <p>No events found.</p>
        )}
      </div>
    </div>
  );
};

export default MyEvents;
