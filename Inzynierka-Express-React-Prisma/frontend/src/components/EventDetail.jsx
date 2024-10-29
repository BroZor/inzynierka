import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import './css/EventDetail.css';

const events = [
  {
    id: 1,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: '../public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '$50',
    country: 'USA',
    state: 'New York',
    organizer: 'Organizer Name',
    category: 'Music Festival',
    attendees: 120,
    costRating: 3,

  },
  
];

const EventDetail = () => {
  const { id } = useParams();
  const event = events.find(event => event.id === parseInt(id));
  const navigate = useNavigate();
  const [interested, setInterested] = useState(false);
  const [attending, setAttending] = useState(false);

  if (!event) {
    return <div>Event not found</div>;
  }

  const handleInterested = () => {
    if (!interested) {
      setAttending(false); 
    }
    setInterested(!interested);
  };

  const handleAttending = () => {
    if (!attending) {
      setInterested(false); 
    }
    setAttending(!attending); 
  };

  

  //ocenki gwiazdeczki
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating); // Pełne gwiazdki
    const starsArray = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        starsArray.push(<span key={i} className="star filled">★</span>); // pelna gwiazdka
      } else {
        starsArray.push(<span key={i} className="star">☆</span>); // psta gwiazdka
      }
    }
    return starsArray;
  };

  return (
    <div className="event-detail">
      <div className="event-detail-wrapper">
        <div className="event-detail-left">
          <img src={event.image_path} alt={event.name} className="event-detail-image" />
          <h2 className="event-detail-title">{event.name}</h2>
          <p className="event-detail-date">Date: {new Date(event.date).toLocaleDateString()}</p>
          <p className="event-detail-city">City: {event.city}</p>
          <p className="event-detail-description">{event.description}</p>
        </div>
        <div className="event-detail-right">
          <p className="event-detail-status">Status: <span className={`event-status ${event.status.toLowerCase()}`}>{event.status}</span></p>
          <p className="event-detail-tags">Tags: {event.tags}</p>
          <p className="event-detail-website">Website: <a href={event.website} target="_blank" rel="noopener noreferrer">{event.website}</a></p>
          <p className="event-detail-ticket-cost">Ticket Cost: {event.ticket_cost}</p>
          <p className="event-detail-country">Country: {event.country}</p>
          <p className="event-detail-state">State: {event.state}</p>
          <p className="event-detail-organizer">Organizer: {event.organizer}</p>
          <p className="event-detail-category">Category: {event.category}</p>
          <p className="event-detail-attendees">Attendees: {event.attendees}</p>

          {/* Wyświetlanie gwiazdek */}
          <div className="event-detail-rating">
            <p>Price Rating: {renderStars(event.costRating)}</p>
          </div>
        </div>
      </div>
      <div className="event-detail-actions">
        <button className={`event-button ${interested ? 'active' : ''}`} onClick={handleInterested}>
          {interested ? 'Not Interested' : 'Interested'}
        </button>
        <button className={`event-button ${attending ? 'active' : ''}`} onClick={handleAttending}>
          {attending ? 'Not Attending' : 'Attending'}
        </button>
      </div>
      <button className="back-button" onClick={() => navigate('/events')}>
        Back to Events List
      </button>
    </div>
  );
};

export default EventDetail;