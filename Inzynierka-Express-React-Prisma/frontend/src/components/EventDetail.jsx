// src/EventDetail.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import {useNavigate } from 'react-router-dom';
import './css/EventDetail.css';

const events = [
  {
    id: 1,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: './public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '$50',
    country: 'USA',
    state: 'New York'
  },
  {
    id: 2,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: 'public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '0',
    country: 'USA',
    state: 'New York'
  },
  {
    id: 3,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: './public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '$50',
    country: 'USA',
    state: 'New York'
  },
  {
    id: 4,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: './public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '$50',
    country: 'USA',
    state: 'New York'
  },
  {
    id: 5,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: './public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '$50',
    country: 'USA',
    state: 'New York'
  },
  {
    id: 6,
    name: 'Event 1',
    date: '2024-07-20',
    city: 'New York',
    image_path: './public/tlo_home.jpg',
    description: 'Description for Event 1',
    status: 'Active',
    tags: 'music, festival',
    website: 'https://event1.com',
    ticket_cost: '$50',
    country: 'USA',
    state: 'New York'
  },
  
  
  // ... pozostałe wydarzenia
];



const EventDetail = () => {
  const { id } = useParams();
  const event = events.find(event => event.id === parseInt(id));
  const navigate = useNavigate();

  if (!event) {
    return <div>Event not found</div>;
  }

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
        </div>
      </div>
      <button className="back-button" onClick={() => navigate('/events')}>
        Back to Events List
      </button>
    </div>
  );
};

export default EventDetail;
