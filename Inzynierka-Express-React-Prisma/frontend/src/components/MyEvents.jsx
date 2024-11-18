import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/MyEvents.css';

const MyEvents = ({ currentUser }) => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([
    {
      id: 1,
      title: 'Concert in the Park',
      date: '2024-10-01',
      city: 'New York',
      cost: 20,
      tags: ['Music', 'Outdoor'],
      userId: 1,
      participants: {
        attending: [1, 2],
        interested: [3],
        organizing: [1],
      }
    },
    {
      id: 2,
      title: 'Art Gallery Opening',
      date: '2024-10-05',
      city: 'Los Angeles',
      cost: 15,
      tags: ['Art', 'Gallery'],
      userId: 2,
      participants: {
        attending: [2],
        interested: [1, 3],
        organizing: [2],
      }
    },
    {
      id: 3,
      title: 'Tech Conference',
      date: '2024-11-01',
      city: 'San Francisco',
      cost: 150,
      tags: ['Technology', 'Networking'],
      userId: 1,
      participants: {
        attending: [1],
        interested: [2],
        organizing: [1],
      }
    },
    {
      id: 4,
      title: 'Food Festival',
      date: '2024-11-10',
      city: 'Chicago',
      cost: 10,
      tags: ['Food', 'Festival'],
      userId: 3,
      participants: {
        attending: [3],
        interested: [1, 2],
        organizing: [3],
      }
    }
  ]);
  
  const [filter, setFilter] = useState('all');
  const [editMode, setEditMode] = useState(null);
  const [formData, setFormData] = useState({ title: '', date: '', city: '', cost: '', tags: [] });
  const [view, setView] = useState('list'); 


  const filteredEvents = events.filter(event => {
  
    const participants = event.participants || { attending: [], interested: [], organizing: [] };

    if (filter === 'upcoming') return new Date(event.date) >= new Date();
    if (filter === 'past') return new Date(event.date) < new Date();
    if (filter === 'organizing') return participants.organizing.includes(currentUser.id);
    if (filter === 'interested') return participants.interested.includes(currentUser.id);
    if (filter === 'attending') return participants.attending.includes(currentUser.id);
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
    navigate(`/edit-event/${event.id}`);
  };

  const handleSave = () => {
    setEvents(prevEvents =>
      prevEvents.map(event =>
        event.id === editMode ? { ...event, ...formData } : event
      )
    );
    setEditMode(null);
  };

  const handleViewChange = (newView) => {
    setView(newView);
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
          <option value="organizing">Organizing</option>
          <option value="interested">Interested</option>
          <option value="attending">Attending</option>
        </select>
      </div>

      <div className="view-buttons">
        <button 
          className={`view-button ${view === 'grid' ? 'active' : ''}`} 
          onClick={() => handleViewChange('grid')}
        >
          Grid View
        </button>
        <button 
          className={`view-button ${view === 'list' ? 'active' : ''}`} 
          onClick={() => handleViewChange('list')}
        >
          List View
        </button>
      </div>

      <div className={`filtered-events ${view}`}>
        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => (
            <div key={event.id} className={`event-item ${view}`}>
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
                  {currentUser && currentUser.id === event.userId && (
                    <div className="event-actions">
                      <button className="event-button" onClick={() => handleEdit(event)}>Edit</button>
                    </div>
                  )}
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
