import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import './css/MyEvents.css';
import useAxiosPrivate from '../hooks/useAxiosPrivate';

const MyEvents = () => {
  const navigate = useNavigate(); 
  const axiosPrivate = useAxiosPrivate();
  const [events, setEvents] = useState({});
  const [savedEvents, setSavedEvents] = useState({});
  const [attendance, setAttendance] = useState({});
  const [interested, setInterested] = useState({});
>>>>>>>>> Temporary merge branch 2
  const [filter, setFilter] = useState('all');
  const [editMode, setEditMode] = useState(null);
  const [formData, setFormData] = useState({ title: '', date: '', city: '', cost: '', tags: [] });
  const [view, setView] = useState('list'); 


<<<<<<<<< Temporary merge branch 1
  const filteredEvents = events.filter(event => {
  
    const participants = event.participants || { attending: [], interested: [], organizing: [] };

    if (filter === 'upcoming') return new Date(event.date) >= new Date();
    if (filter === 'past') return new Date(event.date) < new Date();
    if (filter === 'organizing') return participants.organizing.includes(currentUser.id);
    if (filter === 'interested') return participants.interested.includes(currentUser.id);
    if (filter === 'attending') return participants.attending.includes(currentUser.id);
    return true; 
  });

=========
  /*const filteredEvents = events.filter(event => {
    if (filter === 'upcoming') return new Date(event.date) >= new Date();
    if (filter === 'past') return new Date(event.date) < new Date();
    return true;
  });*/
  useEffect(() => {
    getEvents();
  }, []);
  useEffect(() => {
    console.log(events);
    console.log(savedEvents);
  }, [events]);
>>>>>>>>> Temporary merge branch 2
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

  const getEvents = async () => {
    try {
      const res = axiosPrivate.get('http://localhost:3000/myevents').then((res) => {
        console.log(res.data);
        setEvents(res.data.user_events);
        setSavedEvents(res.data.user_saved_events);
        setAttendance(res.data.attendance);
        setInterested(res.data.interested);
      });
      
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  }

  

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
      <div className="filtered-events">
        {events.length > 0 ? (
          events.map(event => (
            <div className="event" key={event.id}>
              <img src={event.event_image[0]?.event_path} alt={event.title} />
              <div className="event-details">
                <h2>{event.name}</h2>
                <p>{event.event_date[0]?.date}</p>
                <p>{event.city.name}</p>
                <p>{event.ticket_cost}</p>
                <p>{event.tags?.join(', ')}</p>
                <div className="event-actions">
                  <button onClick={() => handleEdit(event)}>Edit</button>
                  <button onClick={() => handleDelete(event.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <h2>No events found</h2>
        )}
      </div>
      <div className="saved-events">
        <h2>Saved Events</h2>
        {savedEvents.length > 0 ? (
          savedEvents.map(event => (
            <div className="event" key={event.id}>
              <img src={event.event_image[0]?.event_path} alt={event.title} />
              <div className="event-details">
                <h2>{event.name}</h2>
                <p>{event.event_date[0]?.date}</p>
                <p>{event.city.name}</p>
                <p>{event.ticket_cost}</p>
                <p>{event.tags?.join(', ')}</p>
              </div>
              <div className='event-actions'>
                <button
                  className={`event-button ${interested.find((e)=> e.event_id === event.id)?.status === "Interested" ? 'active' : ''}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleInterested(event.id); }}>
                  {interested.find((e)=> e.event_id === event.id)?.status == "Interested" ?'Not Interested' : 'Interested'}
                </button>
    
                <button
                  className={`event-button ${attendance.find((e)=>e.event_id === event.id)?.status === "Attending" ? 'active' : ''}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAttending(event.id); }}>
                  {attendance.find((e)=>e.event_id === event.id)?.status === "Attending" ? 'Not Attending' : 'Attending'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <h2>No saved events</h2>
        )}
      </div>
    </div>
  );
};

export default MyEvents;
