import React, { useState, useEffect } from 'react';
import './css/EventList.css';

const EventList = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    // Fetch events from your API or database
    fetch('/api/events')
      .then(response => response.json())
      .then(data => setEvents(data));
  }, []);

  return (
    <div className="eventlist-container">
      <h1>Events</h1>
      <div className="events">
        {events.map(event => (
          <div className="event" key={event.id}>
            <h2>{event.name}</h2>
            <p>{event.date}</p>
            <p>{event.location}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventList;
