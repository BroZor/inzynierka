import React from 'react';
import './css/EventList.css';
import { Link } from 'react-router-dom';

const EventList = () => {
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

  return (
    <div className="event-list">
      {events.map((event) => (
        <div key={event.id} className="event-item">
          <Link to={`/event/${event.id}`}>
            <img src={event.image_path} alt={event.name} className="event-image" />
            </Link>
            <h3 className="event-title">{event.name}</h3>
            <p className="event-date">{new Date(event.date).toLocaleDateString()}</p>
            <p className="event-city">{event.city}</p>
          
        </div>
      ))}
    </div>
  );
};

export default EventList;

